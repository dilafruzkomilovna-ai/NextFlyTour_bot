export const uz = {
  welcome: `🌍 <b>NextFly Tour</b>ga xush kelibsiz!\n\nSayohat rejangizni bizga ishoning — arzon narxlar, sifatli xizmat!`,
  menu: {
    tours: '🗺 Turlar katalogi',
    booking: '📋 Buyurtma berish',
    contact: '📞 Bog\'lanish',
    lang: '🌐 Til',
    home: '🏠 Bosh menyu',
  },
  tours: {
    title: '🗺 <b>Turlar katalogi</b>\n\nQiziqtirgan turni tanlang:',
    detail: (t: Tour) =>
      `✈️ <b>${t.name}</b>\n\n📍 Mamlakat: ${t.country}\n\n📌 <b>Nimalar kiradi:</b>\n${t.includes}`,
    no_tours: 'Hozircha turlar yo\'q.',
    back: '◀️ Orqaga',
    book: '📋 Buyurtma berish',
    all: '🗺 Barcha turlar',
  },
  booking: {
    start: '📋 <b>Buyurtma berish</b>\n\nIsm va familiyangizni yuboring:',
    ask_phone: '📞 Telefon raqamingizni yuboring:\n<i>Masalan: +998 90 123 45 67</i>',
    ask_tour: '🗺 Qaysi turga qiziqasiz?',
    ask_date: '📅 Qachon jo\'nашni xohlaysiz?\n<i>Masalan: Iyun 2026</i>',
    ask_people: '👥 Necha kishi? (kattalar + bolalar)',
    confirm: (data: BookingData) =>
      `✅ <b>Buyurtmangiz qabul qilindi!</b>\n\n👤 Ism: ${data.name}\n📞 Tel: ${data.phone}\n🗺 Tur: ${data.tour}\n🏙 Shahar: ${data.city}\n⭐ Mehmonxona: ${data.stars}\n📅 Sana: ${data.date}\n⏱ Muddat: ${data.duration}\n👥 Kishilar: ${data.people}\n\n⏳ Menejerimiz 30 daqiqa ichida siz bilan bog'lanadi!`,
    cancel: '❌ Bekor qilish',
    back_menu: '🏠 Asosiy menyu',
  },
  contact: `📞 <b>Bog'lanish</b>\n\n👨‍💼 Menejer: @nextfly_manager\n📱 Tel: +998 71 123 45 67\n🕐 Ish vaqti: 09:00–18:00 (Dush–Shan)\n📍 Manzil: Toshkent sh., Chilonzor t.`,
  lang_changed: '✅ Til o\'zgartirildi!',
};

export const ru = {
  welcome: `🌍 Добро пожаловать в <b>NextFly Tour</b>!\n\nДоверьте нам ваш отдых — лучшие цены, качественный сервис!`,
  menu: {
    tours: '🗺 Каталог туров',
    booking: '📋 Оставить заявку',
    contact: '📞 Контакты',
    lang: '🌐 Язык',
    home: '🏠 Главное меню',
  },
  tours: {
    title: '🗺 <b>Каталог туров</b>\n\nВыберите интересующий тур:',
    detail: (t: Tour) =>
      `✈️ <b>${t.name}</b>\n\n📍 Страна: ${t.country}\n\n📌 <b>Что включено:</b>\n${t.includes}`,
    no_tours: 'Туров пока нет.',
    back: '◀️ Назад',
    book: '📋 Оставить заявку',
    all: '🗺 Все туры',
  },
  booking: {
    start: '📋 <b>Оставить заявку</b>\n\nНапишите ваше имя и фамилию:',
    ask_phone: '📞 Напишите ваш номер телефона:\n<i>Например: +998 90 123 45 67</i>',
    ask_tour: '🗺 Какой тур вас интересует?',
    ask_date: '📅 Когда планируете выезд?\n<i>Например: Июнь 2026</i>',
    ask_people: '👥 Сколько человек? (взрослые + дети)',
    confirm: (data: BookingData) =>
      `✅ <b>Заявка принята!</b>\n\n👤 Имя: ${data.name}\n📞 Тел: ${data.phone}\n🗺 Тур: ${data.tour}\n🏙 Город: ${data.city}\n⭐ Отель: ${data.stars}\n📅 Дата: ${data.date}\n⏱ Длительность: ${data.duration}\n👥 Человек: ${data.people}\n\n⏳ Наш менеджер свяжется с вами в течение 30 минут!`,
    cancel: '❌ Отмена',
    back_menu: '🏠 Главное меню',
  },
  contact: `📞 <b>Контакты</b>\n\n👨‍💼 Менеджер: @nextfly_manager\n📱 Тел: +998 71 123 45 67\n🕐 Время работы: 09:00–18:00 (Пн–Сб)\n📍 Адрес: г.Ташкент, Чиланзар`,
  lang_changed: '✅ Язык изменён!',
};

export const en = {
  welcome: `🌍 Welcome to <b>NextFly Tour</b>!\n\nTrust us with your travel plans — best prices, quality service!`,
  menu: {
    tours: '🗺 Tours catalog',
    booking: '📋 Book a tour',
    contact: '📞 Contact us',
    lang: '🌐 Language',
    home: '🏠 Main menu',
  },
  tours: {
    title: '🗺 <b>Tours catalog</b>\n\nSelect a tour:',
    detail: (t: Tour) =>
      `✈️ <b>${t.name}</b>\n\n📍 Country: ${t.country}\n\n📌 <b>What's included:</b>\n${t.includes}`,
    no_tours: 'No tours available.',
    back: '◀️ Back',
    book: '📋 Book this tour',
    all: '🗺 All tours',
  },
  booking: {
    start: '📋 <b>Book a tour</b>\n\nPlease enter your full name:',
    ask_phone: '📞 Enter your phone number:\n<i>Example: +998 90 123 45 67</i>',
    ask_tour: '🗺 Which tour are you interested in?',
    ask_date: '📅 When do you plan to travel?\n<i>Example: June 2026</i>',
    ask_people: '👥 How many people? (adults + children)',
    confirm: (data: BookingData) =>
      `✅ <b>Booking received!</b>\n\n👤 Name: ${data.name}\n📞 Phone: ${data.phone}\n🗺 Tour: ${data.tour}\n🏙 City: ${data.city}\n⭐ Hotel: ${data.stars}\n📅 Date: ${data.date}\n⏱ Duration: ${data.duration}\n👥 People: ${data.people}\n\n⏳ Our manager will contact you within 30 minutes!`,
    cancel: '❌ Cancel',
    back_menu: '🏠 Main menu',
  },
  contact: `📞 <b>Contact us</b>\n\n👨‍💼 Manager: @nextfly_manager\n📱 Phone: +998 71 123 45 67\n🕐 Working hours: 09:00–18:00 (Mon–Sat)\n📍 Address: Tashkent, Chilanzar`,
  lang_changed: '✅ Language changed!',
};

export type Lang = 'uz' | 'ru' | 'en';
export type Translations = typeof uz;

export interface Tour {
  name: string;
  country: string;
  days: number;
  nights: number;
  price: string;
  includes: string;
  nextDate: string;
}

export interface BookingData {
  name: string;
  phone: string;
  tour: string;
  city: string;
  stars: string;
  date: string;
  duration: string;
  people: string;
}

export function t(lang: Lang): Translations {
  if (lang === 'ru') return ru as unknown as Translations;
  if (lang === 'en') return en as unknown as Translations;
  return uz;
}
