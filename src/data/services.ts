// Карточки блока «Что входит в наш подряд».
// optional: true — пункт помечается звёздочкой «*Опционально».
import type { ImageMetadata } from 'astro';
import design from '../assets/images/services/design.jpg';
import prep from '../assets/images/services/prep.jpg';
import greening from '../assets/images/services/greening.jpg';
import service from '../assets/images/services/service.jpg';

export interface Service {
  title: string;
  image: ImageMetadata;
  /** Цвет панели с текстом */
  panel: string;
  /** Цвет заголовка */
  accent: string;
  items: { text: string; optional?: boolean }[];
}

export const services: Service[] = [
  {
    title: 'Проектирование',
    image: design,
    panel: '#193F3D',
    accent: '#6AD2CA',
    items: [
      { text: 'Ландшафтный дизайн' },
      { text: 'Проектирование на местности' },
      { text: 'Подбор и заказ растений' },
      { text: 'Приём, летний прикоп, уход до посадки' },
    ],
  },
  {
    title: 'Подготовка территории',
    image: prep,
    panel: '#50442A',
    accent: '#E3B778',
    items: [
      { text: 'Устройство летнего прикопа' },
      { text: 'Установка затенения', optional: true },
      { text: 'Выемка грунта до отметки отсыпки или отсыпка супеси до нужного уровня' },
      { text: 'Отсыпка с уплотнением' },
      { text: 'Планировка' },
      { text: 'Установка георешётки, геомата или пожарной решётки', optional: true },
      { text: 'Дренажное водоотведение', optional: true },
      { text: 'Дождевые сады', optional: true },
    ],
  },
  {
    title: 'Озеленение',
    image: greening,
    panel: '#2A4A28',
    accent: '#8BDC79',
    items: [
      { text: 'Посадка деревьев, кустарников, многолетников' },
      { text: 'Установка рулонного газона, посев обычного газона или цветущего сада' },
      { text: 'Садовые бордюры и приствольные' },
      { text: 'Мульчирование' },
      { text: 'Полив' },
      { text: 'Стрижки санитарные, формовочные' },
      { text: 'Демонтаж выпавших растений' },
      { text: 'Обработка от вредителей и болезней' },
      { text: 'Внесение удобрений' },
      { text: 'Устройство зимнего прикопа' },
    ],
  },
  {
    title: 'Сервис и гарантия',
    image: service,
    panel: '#373925',
    accent: '#E1E1E1',
    items: [
      { text: 'Гарантийный и регулярный уход' },
      { text: 'Зимний прикоп и консервация' },
      { text: 'Полив, стрижки, обработки, удобрения' },
      { text: 'Полный пакет исполнительной документации' },
    ],
  },
];
