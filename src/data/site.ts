// Общие данные сайта: контакты, ссылки, навигация.

export const TELEGRAM_USER = 'VitalyDyukov';
export const TELEGRAM_URL = `https://t.me/${TELEGRAM_USER}`;

/** Куда ведёт кнопка «Запросить расчёт». Позже можно заменить на форму. */
export const REQUEST_URL = TELEGRAM_URL;

/** Ссылки кнопок. Портфолио — у каждого проекта своё, см. src/data/projects.ts (поле link). */
export const LINKS = {
  projects: 'https://drive.google.com/drive/u/3/folders/1_9Jo1LLtd048M6U0dpVuslQ8w4PMTWw-',
  documents: 'https://drive.google.com/drive/u/3/folders/1r-4YI14WH_ZRxKx-AYbtWZLKv-fiGjFL',
};

export const nav = [
  { label: 'Главная', href: '/', top: true }, // прокрутка наверх без #top в адресе
  { label: 'Решения', href: '#risks' },
  { label: 'Услуги', href: '#services' },
  { label: 'Проекты', href: '#projects' },
  { label: 'Гарантии', href: '#guarantees' },
  { label: 'Документы', href: '#documents' },
  { label: 'Контакты', href: '#contacts' },
];

export const contacts = {
  address: 'г. Новосибирск, ул. Никитина, 10',
  email: 'thegreentime12@gmail.com',
  phones: [
    { label: '8 913 754 88-04', href: 'tel:+79137548804' },
    { label: '8 913 937 22-97', href: 'tel:+79139372297' },
  ],
};
