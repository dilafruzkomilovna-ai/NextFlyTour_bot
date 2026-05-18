export interface Tour {
  id: string;
  photo: string;
  name_uz: string;
  name_ru: string;
  name_en: string;
  country_uz: string;
  country_ru: string;
  country_en: string;
  cities: string[];
  days: number;
  nights: number;
  price_uzs: string;
  price_usd: string;
  includes_uz: string;
  includes_ru: string;
  includes_en: string;
  nextDate_uz: string;
  nextDate_ru: string;
  nextDate_en: string;
  emoji: string;
}

export const TOURS: Tour[] = [
  {
    id: 'turkey',
    photo: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80',
    emoji: '🇹🇷',
    name_uz: 'Turkiyaga sayohat',
    name_ru: 'Путешествие в Турцию',
    name_en: 'Travel to Turkey',
    country_uz: 'Turkiya',
    country_ru: 'Турция',
    country_en: 'Turkey',
    cities: ['Istanbul', 'Antalya', 'Bodrum', 'Kappadokiya', 'Trabzon'],
    days: 7, nights: 6,
    price_uzs: '3 500 000 so\'m',
    price_usd: '$280',
    includes_uz: '✈️ Aviachiptalar\n🛡 Sug\'urta\n🚌 Transfer\n🏨 Mehmonxona',
    includes_ru: '✈️ Авиабилеты\n🛡 Страховка\n🚌 Трансфер\n🏨 Отель',
    includes_en: '✈️ Flight tickets\n🛡 Insurance\n🚌 Transfer\n🏨 Hotel',
    nextDate_uz: '10-iyun 2026',
    nextDate_ru: '10 июня 2026',
    nextDate_en: 'June 10, 2026',
  },
  {
    id: 'uae',
    photo: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
    emoji: '🇦🇪',
    name_uz: 'BAAga sayohat',
    name_ru: 'Путешествие в ОАЭ',
    name_en: 'Travel to UAE',
    country_uz: 'BAA',
    country_ru: 'ОАЭ',
    country_en: 'UAE',
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah'],
    days: 5, nights: 4,
    price_uzs: '5 200 000 so\'m',
    price_usd: '$420',
    includes_uz: '✈️ Aviachiptalar\n🛡 Sug\'urta\n🚌 Transfer\n🏨 Mehmonxona',
    includes_ru: '✈️ Авиабилеты\n🛡 Страховка\n🚌 Трансфер\n🏨 Отель',
    includes_en: '✈️ Flight tickets\n🛡 Insurance\n🚌 Transfer\n🏨 Hotel',
    nextDate_uz: '15-iyun 2026',
    nextDate_ru: '15 июня 2026',
    nextDate_en: 'June 15, 2026',
  },
  {
    id: 'thailand',
    photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80',
    emoji: '🇹🇭',
    name_uz: 'Tailandga sayohat',
    name_ru: 'Путешествие в Таиланд',
    name_en: 'Travel to Thailand',
    country_uz: 'Tailand',
    country_ru: 'Таиланд',
    country_en: 'Thailand',
    cities: ['Bangkok', 'Pattaya', 'Phuket', 'Chiang Mai'],
    days: 10, nights: 9,
    price_uzs: '6 800 000 so\'m',
    price_usd: '$550',
    includes_uz: '✈️ Aviachiptalar\n🛡 Sug\'urta\n🚌 Transfer\n🏨 Mehmonxona',
    includes_ru: '✈️ Авиабилеты\n🛡 Страховка\n🚌 Трансфер\n🏨 Отель',
    includes_en: '✈️ Flight tickets\n🛡 Insurance\n🚌 Transfer\n🏨 Hotel',
    nextDate_uz: '20-iyun 2026',
    nextDate_ru: '20 июня 2026',
    nextDate_en: 'June 20, 2026',
  },
  {
    id: 'egypt',
    photo: 'https://images.unsplash.com/photo-1539768942893-daf53e448371?w=800&q=80',
    emoji: '🇪🇬',
    name_uz: 'Misrga sayohat',
    name_ru: 'Путешествие в Египет',
    name_en: 'Travel to Egypt',
    country_uz: 'Misr',
    country_ru: 'Египет',
    country_en: 'Egypt',
    cities: ['Sharm el-Sheikh', 'Hurghada', 'Cairo', 'Luxor'],
    days: 8, nights: 7,
    price_uzs: '4 100 000 so\'m',
    price_usd: '$330',
    includes_uz: '✈️ Aviachiptalar\n🛡 Sug\'urta\n🚌 Transfer\n🏨 Mehmonxona',
    includes_ru: '✈️ Авиабилеты\n🛡 Страховка\n🚌 Трансфер\n🏨 Отель',
    includes_en: '✈️ Flight tickets\n🛡 Insurance\n🚌 Transfer\n🏨 Hotel',
    nextDate_uz: '5-iyul 2026',
    nextDate_ru: '5 июля 2026',
    nextDate_en: 'July 5, 2026',
  },
  {
    id: 'malaysia',
    photo: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&q=80',
    emoji: '🇲🇾',
    name_uz: 'Malayziyaga sayohat',
    name_ru: 'Путешествие в Малайзию',
    name_en: 'Travel to Malaysia',
    country_uz: 'Malayziya',
    country_ru: 'Малайзия',
    country_en: 'Malaysia',
    cities: ['Kuala Lumpur', 'Langkawi', 'Penang', 'Johor Bahru'],
    days: 9, nights: 8,
    price_uzs: '5 900 000 so\'m',
    price_usd: '$475',
    includes_uz: '✈️ Aviachiptalar\n🛡 Sug\'urta\n🚌 Transfer\n🏨 Mehmonxona',
    includes_ru: '✈️ Авиабилеты\n🛡 Страховка\n🚌 Трансфер\n🏨 Отель',
    includes_en: '✈️ Flight tickets\n🛡 Insurance\n🚌 Transfer\n🏨 Hotel',
    nextDate_uz: '12-iyul 2026',
    nextDate_ru: '12 июля 2026',
    nextDate_en: 'July 12, 2026',
  },
];

export function getTour(id: string): Tour | undefined {
  return TOURS.find(t => t.id === id);
}
