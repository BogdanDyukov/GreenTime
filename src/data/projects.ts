// Карточки блока «Проекты». Чтобы добавить проект:
// 1) положите фото в src/assets/images/projects/
// 2) импортируйте его ниже и добавьте объект в массив projects.
// link — своя ссылка на портфолио для каждой карточки ('#' — заглушка).
import type { ImageMetadata } from 'astro';
import evropeyskiyBereg from '../assets/images/projects/evropeyskiy-bereg.jpg';
import urbanVilla from '../assets/images/projects/urban-villa.jpg';
import lokomotivArena from '../assets/images/projects/lokomotiv-arena.jpg';
import aeroport from '../assets/images/projects/aeroport.jpg';
import gorodNaOzere from '../assets/images/projects/gorod-na-ozere.jpg';
import krasnoobsk from '../assets/images/projects/krasnoobsk.jpg';
import skverArtemeva from '../assets/images/projects/skver-artemeva.jpg';
import tomsk from '../assets/images/projects/tomsk.jpg';
import naDekabristov from '../assets/images/projects/na-dekabristov.jpg';

export interface Project {
  title: string;
  description: string;
  image: ImageMetadata;
  area: string;
  duration: string;
  works: string;
  link: string;
  /** Фото для галереи «К портфолио». Если не задано — кнопка ведёт по ссылке link. */
  gallery?: ImageMetadata[];
}

export const projects: Project[] = [
  {
    title: 'ЖК «Европейский берег»',
    description:
      '«Европейский берег» — это дома переменной этажности, урбан-виллы, кварталы и башни. Всё, что нужно для спокойной жизни.',
    image: evropeyskiyBereg,
    area: '6 000 м²',
    duration: '90 дней',
    works: 'Деревья, кустарники, многолетники, посевной газон, цветущий сад, геопластика, дождевые сады, мульчирование.',
    link: 'https://drive.google.com/drive/u/3/folders/1hRwuq_D3Tuf_3szwD7TUG1aIoup1eWws',
  },
  {
    title: 'ЖК «Урбан-вилла»',
    description:
      '«Никитина» — квартал из восьми урбан-вилл и башни на пересечении улиц Декабристов и Никитина. Именно тут сбудется любая мечта.',
    image: urbanVilla,
    area: '5 000 м²',
    duration: '60 дней',
    works: 'Деревья, кустарники, многолетники, газон (рулонный, посевной), цветущий сад, геопластика, зона патио, мульчирование.',
    link: 'https://drive.google.com/drive/u/3/folders/1osSQjtJnpblcD3qYgnjJWVJlBpJX0hzo',
  },
  {
    title: '«Локомотив-Арена»',
    description:
      'Это крупнейшая площадка Новосибирска, где регулярно проходят волейбольные матчи и выступления популярных исполнителей и актёров!',
    image: lokomotivArena,
    area: '3 000 м²',
    duration: '14 дней',
    works: 'Деревья, кустарники, многолетники, газон (рулонный, посевной), мульчирование, декоративная крошка.',
    link: 'https://drive.google.com/drive/u/3/folders/1fZ7YMj3bukCX_yUMZYpxQ9-gHWonRawO',
  },
  {
    title: 'Аэропорт',
    description:
      'Современный жилой квартал Брусники в Заельцовском районе Новосибирска. Проект объединяет жилую среду, общественные пространства и собственную спортивную инфраструктуру.',
    image: aeroport,
    area: '4 500 м²',
    duration: '120 дней',
    works: 'Деревья, кустарники, многолетники, газон (рулонный, посевной).',
    link: 'https://drive.google.com/drive/u/1/folders/1xg0YpUZCZKhluY54y4-3zO8VMt6RDSlZ',
  },
  {
    title: '«Город на озере»',
    description:
      'Масштабный проект Брусники у озера Верховое. Концепция объединяет современную архитектуру, зелёные дворы и общественные пространства у воды.',
    image: gorodNaOzere,
    area: '10 000 м²',
    duration: '45 дней',
    works:
      'Газон (рулонный, посевной), водоотведение, дренаж волейбольной площадки, устройство волейбольной площадки, пляж и отсыпка бутом территории между пляжем и озером.',
    link: 'https://drive.google.com/drive/u/1/folders/1LbFDKaVH2NVn3vl0GXX0aOd4LNlecT_6',
  },
  {
    title: 'Краснообск',
    description:
      'Зелёный жилой район Брусники в Краснообске. Проект объединяет дома разной этажности и благоустроенную жилую среду в окружении зелёной территории.',
    image: krasnoobsk,
    area: '6 500 м²',
    duration: '90 дней',
    works: 'Деревья, кустарники, многолетники, дождевые сады.',
    link: 'https://drive.google.com/drive/u/1/folders/1osGet_ngLyMpPdn4sOdwuJRRjveyrLAV',
  },
  {
    title: 'Сквер Артемьева',
    description:
      'Музыкальный сквер в Новосибирске, посвящённый композитору Эдуарду Артемьеву. Новое общественное пространство с прогулочными зонами, освещением и масштабным озеленением.',
    image: skverArtemeva,
    area: '20 000 м²',
    duration: '90 дней',
    works: 'Деревья, кустарники, многолетники, посевной газон.',
    link: 'https://drive.google.com/drive/u/1/folders/1Y1m9UlWT6f7-pLmO-oStE5sG2O2R_1Dj',
  },
  {
    title: 'Томск',
    description:
      'Жилой квартал на Енисейской — современная городская среда в центральной части Томска. В основе концепции — зелёные пространства и благоустроенные дворы.',
    image: tomsk,
    area: '3 500 м²',
    duration: '60 дней',
    works: 'Деревья, кустарники, многолетники, газон (рулонный, посевной), дождевые сады.',
    link: 'https://drive.google.com/drive/u/1/folders/1eQ0NGtjWpaNuKi0HBhMXqycU-AjHyD8N',
  },
  {
    title: 'ЖК «На Декабристов»',
    description:
      'Квартал в деловом центре Новосибирска — масштабный проект редевелопмента с приватными дворами-парками и современной архитектурой.',
    image: naDekabristov,
    area: '4 500 м²',
    duration: '90 дней',
    works: 'Деревья, кустарники, многолетники, газон (рулонный, посевной).',
    link: 'https://drive.google.com/drive/u/1/folders/1QMrw48AVGpkCyUPlsL6sBdYE84q5Hh_j',
  },
];

// ─── ДЕМО-ГАЛЕРЕИ (заглушки) ───────────────────────────────────────────────
// Пока фото с Google Drive не подключены, в галерею каждого проекта кладём
// его собственное фото + 8 других картинок сайта. Удалить этот блок,
// когда галереи начнут собираться из папок Drive.
import hero from '../assets/images/hero.jpg';
import cta from '../assets/images/cta-bg.jpg';
import { services } from './services';

const demoPool = [...projects.map((p) => p.image), ...services.map((s) => s.image), hero, cta];
projects.forEach((p, i) => {
  const others = demoPool.filter((img) => img !== p.image);
  const shift = (i * 3) % others.length;
  p.gallery = [p.image, ...others.slice(shift), ...others.slice(0, shift)].slice(0, 9);
});
