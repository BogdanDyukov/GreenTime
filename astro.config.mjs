import { defineConfig } from 'astro/config';

// Адрес и путь сайта подставляет GitHub Actions (см. .github/workflows/deploy.yml):
//   SITE_URL  — например https://username.github.io
//   BASE_PATH — например /site_papa (для своего домена будет пусто)
// Локально (npm run dev / build) переменных нет — сайт работает от корня.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  compressHTML: true,
});
