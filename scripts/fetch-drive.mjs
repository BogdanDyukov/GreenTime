// Скачивает фото проектов из папок Google Drive в src/assets/drive/<ID папки>/.
// Дальше Astro сам сожмёт их в WebP при сборке, а галерея «К портфолио» их покажет.
//
// Откуда берутся папки: поле link у проектов в src/data/projects.ts
//   (ссылка вида https://drive.google.com/drive/folders/<ID>).
// Ключ: переменная окружения GOOGLE_API_KEY
//   - локально — в файле .env (он в .gitignore): GOOGLE_API_KEY=...
//   - в GitHub Actions — секрет репозитория GOOGLE_API_KEY.
// Папки на Drive должны быть открыты: «Все, у кого есть ссылка».
//
// Качаются уменьшенные копии (до 1600 px) параллельно — быстро и без лимитов API.
// Подпапки и ярлыки тоже просматриваются. Повторный запуск докачивает только новые/изменённые фото и удаляет те,
// которых больше нет в папке. Без ключа или без сети скрипт не падает —
// сайт соберётся с уже скачанными фото.

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src/assets/drive');
const PROJECTS_FILE = path.join(ROOT, 'src/data/projects.ts');
const KEY = process.env.GOOGLE_API_KEY;
const API = 'https://www.googleapis.com/drive/v3/files';

// Форматы, которые умеет обрабатывать сборщик картинок (HEIC с iPhone — нет)
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const log = (...a) => console.log('[drive]', ...a);

if (!KEY) {
  log('GOOGLE_API_KEY не задан — пропускаю загрузку, использую уже скачанные фото.');
  process.exit(0);
}

const source = await readFile(PROJECTS_FILE, 'utf8');
const folders = [...new Set([...source.matchAll(/drive\.google\.com\/[^'"\s]*folders\/([\w-]{10,})/g)].map((m) => m[1]))];

// Название проекта для каждой папки (ищем title перед ссылкой в projects.ts) — для понятного лога
const titles = {};
for (const m of source.matchAll(/title:\s*'([^']+)'[\s\S]*?folders\/([\w-]{10,})/g)) titles[m[2]] ??= m[1];
const label = (id) => (titles[id] ?? id).padEnd(24).slice(0, 24);
log(`папок в projects.ts: ${folders.length}`);

const md5 = async (file) => createHash('md5').update(await readFile(file)).digest('hex');

const FOLDER = 'application/vnd.google-apps.folder';

// Все файлы папки, включая вложенные подпапки
async function listFiles(folderId, prefix = '') {
  const files = [];
  let pageToken;
  do {
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false`,
      fields:
        'nextPageToken, files(id, name, mimeType, md5Checksum, modifiedTime, thumbnailLink, shortcutDetails(targetId, targetMimeType))',
      pageSize: '1000',
      // без этого API не видит файлы на общих дисках (Shared Drives)
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
      key: KEY,
    });
    if (pageToken) params.set('pageToken', pageToken);
    const res = await fetch(`${API}?${params}`);
    if (!res.ok) {
      const hint = res.status === 404 ? ' (папка не найдена или закрыта — нужен доступ «Все, у кого есть ссылка»)' : '';
      throw new Error(`HTTP ${res.status}${hint}: ${(await res.text()).slice(0, 200)}`);
    }
    const data = await res.json();
    for (let f of data.files) {
      // ярлык (shortcut) — подменяем на файл/папку, на которые он ссылается
      if (f.shortcutDetails)
        f = { ...f, id: f.shortcutDetails.targetId, mimeType: f.shortcutDetails.targetMimeType, md5Checksum: undefined, thumbnailLink: undefined };
      if (f.mimeType === FOLDER) files.push(...(await listFiles(f.id, `${prefix}${f.name}/`)));
      else files.push({ ...f, path: prefix + f.name });
    }
    pageToken = data.nextPageToken;
  } while (pageToken);
  return files;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Причина ошибки из ответа Google (rateLimitExceeded, cannotDownloadFile, …)
async function reasonOf(res) {
  const text = await res.text();
  try {
    const e = JSON.parse(text).error;
    return e?.errors?.[0]?.reason || e?.message || text.slice(0, 200);
  } catch {
    return text.slice(0, 200);
  }
}

// Сколько файлов качать одновременно и до какого размера (длинная сторона, px)
const PARALLEL = 6;
const SIZE = 1600;

const TYPE_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const RETRYABLE = new Set(['rateLimitExceeded', 'userRateLimitExceeded', 'backendError', 'internalError']);

// Запрос с повторами: Google иногда временно ограничивает частоту
async function fetchRetry(url, init) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, init);
    if (res.ok) return res;
    const reason = await reasonOf(res);
    const retry = res.status === 429 || res.status >= 500 || RETRYABLE.has(reason);
    if (!retry || attempt >= 4) throw new Error(`HTTP ${res.status} ${reason}`);
    await sleep(1500 * 2 ** attempt);
  }
}

// Сначала — готовая уменьшенная копия с CDN Google (быстро, ~0.3–0.5 МБ),
// если её нет — оригинал через API (медленно, 5–10 МБ). Возвращает { data, ext }.
async function download(f) {
  if (f.thumbnailLink) {
    try {
      const url = /=s\d+$/.test(f.thumbnailLink) ? f.thumbnailLink.replace(/=s\d+$/, `=s${SIZE}`) : `${f.thumbnailLink}=s${SIZE}`;
      const res = await fetchRetry(url, { headers: { Accept: 'image/jpeg' } });
      const type = (res.headers.get('content-type') || '').split(';')[0];
      if (TYPE_EXT[type]) return { data: Buffer.from(await res.arrayBuffer()), ext: TYPE_EXT[type] };
    } catch {
      // упадём на оригинал
    }
  }
  const res = await fetchRetry(`${API}/${f.id}?alt=media&supportsAllDrives=true&key=${KEY}`);
  return { data: Buffer.from(await res.arrayBuffer()), ext: EXT[f.mimeType] };
}

// Прогресс: в терминале — строка, обновляемая на месте; в CI — строка каждые 25%
const TTY = process.stdout.isTTY;
function progress(name, total) {
  let done = 0;
  let bytes = 0;
  let lastStep = -1;
  const render = () => {
    const width = 20;
    const fill = total ? Math.round((done / total) * width) : width;
    const bar = '█'.repeat(fill) + '░'.repeat(width - fill);
    return `[drive] ${name} ${bar} ${String(done).padStart(String(total).length)}/${total}  ${(bytes / 1048576).toFixed(1)} МБ`;
  };
  return {
    tick(size) {
      done++;
      bytes += size;
      if (TTY) process.stdout.write(`\r${render()}`);
      else {
        const step = Math.floor((done / total) * 4);
        if (step !== lastStep) {
          lastStep = step;
          console.log(render());
        }
      }
    },
    end() {
      if (TTY && total) process.stdout.write('\r\x1b[2K');
    },
  };
}

// Выполнить задачи с ограничением параллельности
async function pool(items, limit, worker) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) await worker(items[next++]);
    }),
  );
}

// Какие версии файлов уже скачаны: { id: md5 или дата изменения }
const MANIFEST = path.join(OUT, '.manifest.json');
const manifest = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, 'utf8')) : {};
const version = (f) => f.md5Checksum || f.modifiedTime || 'v1';

let failed = 0;
for (const folderId of folders) {
  const dir = path.join(OUT, folderId);
  try {
    const all = await listFiles(folderId);
    const images = all.filter((f) => EXT[f.mimeType]);
    // что пропущено и почему (видео, HEIC, документы…)
    const skipped = Object.entries(
      all.filter((f) => !EXT[f.mimeType]).reduce((acc, f) => ((acc[f.mimeType] = (acc[f.mimeType] ?? 0) + 1), acc), {}),
    )
      .map(([type, n]) => `${type} ×${n}`)
      .join(', ');
    await mkdir(dir, { recursive: true });
    const existing = await readdir(dir);
    const findLocal = (id) => existing.find((n) => n.endsWith(`__${id}${path.extname(n)}`));

    // что нужно (до)качать
    const todo = [];
    for (const f of images) {
      const local = findLocal(f.id);
      if (local && manifest[f.id] === version(f)) continue;
      // файл, скачанный старой версией скрипта (оригинал) — проверяем по контрольной сумме
      if (local && !manifest[f.id] && f.md5Checksum && (await md5(path.join(dir, local))) === f.md5Checksum) {
        manifest[f.id] = version(f);
        continue;
      }
      todo.push(f);
    }

    let downloaded = 0;
    const errors = [];
    const bar = progress(label(folderId), todo.length);
    await pool(todo, PARALLEL, async (f) => {
      let size = 0;
      try {
        const { data, ext } = await download(f);
        size = data.length;
        // имя файла: исходное имя (для сортировки) + id (уникальность)
        const base = f.path
          .replace(/\.[^.]+$/, '')
          .replace(/[^\p{L}\p{N}-]+/gu, '_') // пробелы, скобки, «_» → один «_»
          .replace(/^_|_$/g, '')
          .slice(0, 60);
        const old = findLocal(f.id);
        if (old) await rm(path.join(dir, old));
        await writeFile(path.join(dir, `${base}__${f.id}${ext}`), data);
        manifest[f.id] = version(f);
        downloaded++;
      } catch (err) {
        errors.push(`${f.path}: ${err.message}`);
      }
      bar.tick(size);
    });
    bar.end();

    // удаляем то, чего больше нет в папке на Drive
    // ID ищем по списку с Drive, а не разбором имени (в именах бывают «__» из пробелов и скобок)
    let removed = 0;
    for (const name of await readdir(dir)) {
      if (!images.some((f) => name.endsWith(`__${f.id}${path.extname(name)}`))) {
        await rm(path.join(dir, name));
        removed++;
      }
    }

    log(
      `${label(folderId)} ✓ фото ${images.length}, скачано ${downloaded}, удалено ${removed}` +
        (skipped ? `; пропущено (не JPG/PNG/WebP): ${skipped}` : '') +
        (all.length === 0 ? '; папка пуста' : '') +
        (errors.length ? `; НЕ скачано ${errors.length}` : ''),
    );
    if (errors.length) {
      failed++;
      errors.slice(0, 3).forEach((e) => log(`  ${e}`));
      if (errors.length > 3) log(`  …и ещё ${errors.length - 3}`);
    }
  } catch (err) {
    failed++;
    log(`${label(folderId)} ✗ ОШИБКА — ${err.message}`);
  }
}

await mkdir(OUT, { recursive: true });
await writeFile(MANIFEST, JSON.stringify(manifest, null, 1));

if (failed) {
  log(`папок с ошибками: ${failed}.`);
  log('  rateLimitExceeded / userRateLimitExceeded — лимит Google: запустите позже, докачается остальное;');
  log('  cannotDownloadFile — у файлов запрещено скачивание: в Drive «Настройки доступа» → ⚙ → разрешить читателям скачивание;');
  log('  notFound / 404 — нет доступа: «Все, у кого есть ссылка».');
}
