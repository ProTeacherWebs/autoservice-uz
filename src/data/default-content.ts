export type SiteContentMap = {
  brand_name: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  address: string;
  phone: string;
  hours: string;
  about_title: string;
  about_text: string;
};

export type ServiceCategory =
  | "ТО и масла"
  | "Диагностика"
  | "Ходовая и тормоза"
  | "Двигатель и электрика"
  | "Гибриды и EV";

export interface ServiceItem {
  id: number;
  title: string;
  category: ServiceCategory;
  description: string;
  priceUzs: number;
  durationMin: number;
  isActive: boolean;
  sortOrder: number;
}

export interface QaEntry {
  id: number;
  question: string;
  normalizedQuestion: string;
  keywords: string;
  answer: string;
  source: "admin" | "ai";
  hitCount: number;
}

export interface ChatMessageItem {
  id: number;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  source: "user" | "admin_kb" | "ai";
  isEdited: boolean;
  createdAt: string;
}

export interface ReviewItem {
  id: number;
  author: string;
  carModel: string;
  district: string;
  quote: string;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "ТО и масла",
  "Диагностика",
  "Ходовая и тормоза",
  "Двигатель и электрика",
  "Гибриды и EV",
];

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  brand_name: "Vektor Auto",
  hero_eyebrow: "Ташкент / Сервис полного цикла",
  hero_title: "Точный сервис и диагностика для вашего автомобиля",
  hero_subtitle:
    "Прозрачная смета в сумах до начала работ, оригинальные расходники и гарантия 6 месяцев на ремонт",
  address: "г. Ташкент, пр. Амира Темура, 108",
  phone: "+998 (71) 200-45-80",
  hours: "Ежедневно с 09:00 до 20:00",
  about_title: "Инженерный подход без лишних замен",
  about_text:
    "Работаем с Chevrolet, Kia, Hyundai, BYD, Toyota и европейскими марками. Перед началом ремонта согласуем точную стоимость в сумах и выдаем фотоотчет по узлам.",
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    title: "Замена моторного масла и фильтра",
    category: "ТО и масла",
    description: "Синтетическое масло по допуску OEM, замена фильтра и проверка уровней всех технических жидкостей",
    priceUzs: 280000,
    durationMin: 40,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 2,
    title: "Полное плановое ТО",
    category: "ТО и масла",
    description: "Масло, масляный, воздушный и салонный фильтры, осмотр подвески и считывание ошибок",
    priceUzs: 850000,
    durationMin: 90,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 3,
    title: "Замена масла в АКПП с промывкой",
    category: "ТО и масла",
    description: "Аппаратная замена трансмиссионной жидкости с проверкой адаптаций и состояния поддона",
    priceUzs: 1150000,
    durationMin: 120,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 4,
    title: "Компьютерная диагностика OBD-II",
    category: "Диагностика",
    description: "Чтение и расшифровка кодов ЭБУ, проверка топливных коррекций, датчиков и систем ABS/SRS",
    priceUzs: 180000,
    durationMin: 35,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 5,
    title: "Диагностика ходовой части",
    category: "Диагностика",
    description: "Осмотр шаровых опор, сайлентблоков, амортизаторов, ШРУСов и рулевых тяг на подъемнике",
    priceUzs: 150000,
    durationMin: 30,
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 6,
    title: "Предпокупочный осмотр авто",
    category: "Диагностика",
    description: "Проверка кузова толщиномером, компьютерная диагностика, эндоскопия и оценка вложений в сумах",
    priceUzs: 450000,
    durationMin: 75,
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 7,
    title: "Замена тормозных колодок",
    category: "Ходовая и тормоза",
    description: "Замена передних или задних колодок с очисткой направляющих суппортов и проверкой дисков",
    priceUzs: 220000,
    durationMin: 45,
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 8,
    title: "3D развал-схождение",
    category: "Ходовая и тормоза",
    description: "Регулировка углов установки колес на лазерном стенде с выдачей контрольной карты",
    priceUzs: 260000,
    durationMin: 50,
    isActive: true,
    sortOrder: 8,
  },
  {
    id: 9,
    title: "Ремонт рулевой рейки",
    category: "Ходовая и тормоза",
    description: "Разборка, замена сальников и втулок, проверка на стенде под давлением и калибровка",
    priceUzs: 1400000,
    durationMin: 240,
    isActive: true,
    sortOrder: 9,
  },
  {
    id: 10,
    title: "Чистка форсунок и дросселя",
    category: "Двигатель и электрика",
    description: "Промывка инжектора, очистка дроссельной заслонки и адаптация холостого хода",
    priceUzs: 380000,
    durationMin: 70,
    isActive: true,
    sortOrder: 10,
  },
  {
    id: 11,
    title: "Замена комплекта ГРМ",
    category: "Двигатель и электрика",
    description: "Замена ремня или цепи ГРМ, роликов и помпы с выставлением меток спецприспособлением",
    priceUzs: 950000,
    durationMin: 210,
    isActive: true,
    sortOrder: 11,
  },
  {
    id: 12,
    title: "Ремонт автоэлектрики и АКБ",
    category: "Двигатель и электрика",
    description: "Поиск утечек тока, диагностика генератора, стартера и жгутов проводки",
    priceUzs: 300000,
    durationMin: 60,
    isActive: true,
    sortOrder: 12,
  },
  {
    id: 13,
    title: "Диагностика батареи BYD и гибридов",
    category: "Гибриды и EV",
    description: "Проверка балансировки ячеек ВВБ, инвертора и системы терморегулирования электропривода",
    priceUzs: 350000,
    durationMin: 60,
    isActive: true,
    sortOrder: 13,
  },
  {
    id: 14,
    title: "Обслуживание редуктора EV",
    category: "Гибриды и EV",
    description: "Замена трансмиссионного масла в редукторе электромобиля и осмотр высоковольтных разъемов",
    priceUzs: 420000,
    durationMin: 50,
    isActive: true,
    sortOrder: 14,
  },
];

export const DEFAULT_QA_ENTRIES: QaEntry[] = [
  {
    id: 1,
    question: "Сколько стоит замена масла?",
    normalizedQuestion: "сколько стоит замена масла",
    keywords: "замена масла цена стоимость сколько моторное",
    answer:
      "Работа по замене моторного масла и фильтра стоит 280 000 сум, включая проверку всех технических жидкостей. Полное плановое ТО с тремя фильтрами стоит 850 000 сум.",
    source: "admin",
    hitCount: 14,
  },
  {
    id: 2,
    question: "Где вы находитесь в Ташкенте?",
    normalizedQuestion: "где вы находитесь в ташкенте",
    keywords: "адрес ташкент локация где находится график время работы",
    answer:
      "Наш техцентр находится по адресу: г. Ташкент, пр. Амира Темура, 108. Мы работаем ежедневно с 09:00 до 20:00 без выходных. Телефон: +998 (71) 200-45-80.",
    source: "admin",
    hitCount: 19,
  },
  {
    id: 3,
    question: "Обслуживаете ли BYD и гибриды?",
    normalizedQuestion: "обслуживаете ли byd и гибриды",
    keywords: "byd гибрид электромобиль батарея редуктор ev",
    answer:
      "Да, у нас есть профильный пост для гибридов и электромобилей BYD. Диагностика высоковольтной батареи и инвертора стоит 350 000 сум, обслуживание редуктора EV стоит 420 000 сум.",
    source: "admin",
    hitCount: 9,
  },
  {
    id: 4,
    question: "Какая гарантия на работы?",
    normalizedQuestion: "какая гарантия на работы",
    keywords: "гарантия срок ремонт запчасти",
    answer:
      "Мы предоставляем официальную гарантию 6 месяцев или 10 000 км пробега на все выполненные работы и установленные в нашем техцентре запчасти.",
    source: "admin",
    hitCount: 11,
  },
];

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 1,
    author: "Тимур Каримов",
    carModel: "Chevrolet Malibu 2",
    district: "Юнусабад",
    quote:
      "Приехал на стук в передней подвеске. Сразу показали люфт на подъемнике, согласовали смету в сумах без навязывания лишних деталей и уложились за два часа.",
  },
  {
    id: 2,
    author: "Дильшод Рахимов",
    carModel: "BYD Song Plus",
    district: "Мирзо-Улугбекский район",
    quote:
      "Делал диагностику батареи и замену масла в редукторе. Мастер выдал распечатку по ячейкам и дал понятные рекомендации на ближайшие 20 000 км.",
  },
  {
    id: 3,
    author: "Азиза Насырова",
    carModel: "Kia K5",
    district: "Яккасарайский район",
    quote:
      "Очень удобно, что предварительную сумму можно посчитать заранее и записаться через форму. Машину приняли точно ко времени.",
  },
  {
    id: 4,
    author: "Шерзод Усманов",
    carModel: "Chevrolet Onix",
    district: "Чиланзар",
    quote:
      "Проходил плановое ТО и чистку дросселя. Двигатель стал работать заметно ровнее, а итоговая цена в чеке совпала с расчетом на сайте.",
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Запись и приемка",
    description:
      "Фиксируем жалобы, осматриваем автомобиль и принимаем машину в бокс без ожидания в очереди.",
  },
  {
    step: "02",
    title: "Точная диагностика",
    description:
      "Проводим компьютерное сканирование и инструментальный осмотр узлов на подъемнике.",
  },
  {
    step: "03",
    title: "Смета в сумах",
    description:
      "Согласуем точный список работ, запчастей и итоговую цену в UZS до начала ремонта.",
  },
  {
    step: "04",
    title: "Выдача и гарантия",
    description:
      "Тестируем автомобиль после сборки, показываем замененные детали и даем гарантию 6 месяцев.",
  },
];
