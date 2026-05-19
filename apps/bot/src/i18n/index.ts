export const uz = {
  welcome: `✈️ <b>NextFly</b> — Sayohat agentligi\n━━━━━━━━━━━━━━━━━━\n\nQulay narxlar · Sifatli xizmat · Tez buyurtma`,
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
      `━━━━━━━━━━━━━━━━\n✅ <b>ARIZANGIZ QABUL QILINDI!</b>\n━━━━━━━━━━━━━━━━\n\n👤 <b>Ism:</b> ${data.name}\n📞 <b>Tel:</b> ${data.phone}\n\n🗺 <b>Tur:</b> ${data.tour}\n🏙 <b>Shahar:</b> ${data.city}\n⭐ <b>Mehmonxona:</b> ${data.stars}\n\n📅 <b>Sana:</b> ${data.date}\n⏱ <b>Muddat:</b> ${data.duration}\n👥 <b>Kishilar:</b> ${data.people}\n\n━━━━━━━━━━━━━━━━\n⏳ Menejerimiz <b>30 daqiqa</b> ichida bog'lanadi!`,
    cancel: '❌ Bekor qilish',
    back_menu: '🏠 Asosiy menyu',
  },
  contact: `📞 <b>Bog'lanish</b>\n\n👨‍💼 Menejer: @nextfly_manager\n📱 Tel: +998 71 123 45 67\n🕐 Ish vaqti: 09:00–18:00 (Dush–Shan)\n📍 Manzil: Toshkent sh., Chilonzor t.`,
  lang_changed: '✅ Til o\'zgartirildi!',
};

export const ru = {
  welcome: `✈️ <b>NextFly</b> — Туристическое агентство\n━━━━━━━━━━━━━━━━━━\n\nЛучшие цены · Качественный сервис · Быстро`,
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
      `━━━━━━━━━━━━━━━━\n✅ <b>ЗАЯВКА ПРИНЯТА!</b>\n━━━━━━━━━━━━━━━━\n\n👤 <b>Имя:</b> ${data.name}\n📞 <b>Тел:</b> ${data.phone}\n\n🗺 <b>Тур:</b> ${data.tour}\n🏙 <b>Город:</b> ${data.city}\n⭐ <b>Отель:</b> ${data.stars}\n\n📅 <b>Дата:</b> ${data.date}\n⏱ <b>Длительность:</b> ${data.duration}\n👥 <b>Человек:</b> ${data.people}\n\n━━━━━━━━━━━━━━━━\n⏳ Наш менеджер свяжется с вами в течение <b>30 минут</b>!`,
    cancel: '❌ Отмена',
    back_menu: '🏠 Главное меню',
  },
  contact: `📞 <b>Контакты</b>\n\n👨‍💼 Менеджер: @nextfly_manager\n📱 Тел: +998 71 123 45 67\n🕐 Время работы: 09:00–18:00 (Пн–Сб)\n📍 Адрес: г.Ташкент, Чиланзар`,
  lang_changed: '✅ Язык изменён!',
};

export const en = {
  welcome: `✈️ <b>NextFly</b> — Travel Agency\n━━━━━━━━━━━━━━━━━━\n\nBest prices · Quality service · Fast booking`,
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
      `━━━━━━━━━━━━━━━━\n✅ <b>BOOKING CONFIRMED!</b>\n━━━━━━━━━━━━━━━━\n\n👤 <b>Name:</b> ${data.name}\n📞 <b>Phone:</b> ${data.phone}\n\n🗺 <b>Tour:</b> ${data.tour}\n🏙 <b>City:</b> ${data.city}\n⭐ <b>Hotel:</b> ${data.stars}\n\n📅 <b>Date:</b> ${data.date}\n⏱ <b>Duration:</b> ${data.duration}\n👥 <b>People:</b> ${data.people}\n\n━━━━━━━━━━━━━━━━\n⏳ Our manager will contact you within <b>30 minutes</b>!`,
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
