import { Markup } from 'telegraf';

const DAYS_UZ = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
const DAYS_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const DAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const MONTHS_UZ = ['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'];
const MONTHS_RU = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export function buildCalendar(year: number, month: number, lang = 'uz') {
  const days   = lang === 'ru' ? DAYS_RU   : lang === 'en' ? DAYS_EN   : DAYS_UZ;
  const months = lang === 'ru' ? MONTHS_RU : lang === 'en' ? MONTHS_EN : MONTHS_UZ;

  const title = `${months[month]} ${year}`;
  const today = new Date();
  today.setHours(0,0,0,0);

  // Prev / title / next row
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear  = month === 0 ? year - 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear  = month === 11 ? year + 1 : year;

  const rows: ReturnType<typeof Markup.button.callback>[][] = [];

  // Header row
  rows.push([
    Markup.button.callback('◀️', `cal:${prevYear}:${prevMonth}`),
    Markup.button.callback(`📅 ${title}`, 'cal:ignore'),
    Markup.button.callback('▶️', `cal:${nextYear}:${nextMonth}`),
  ]);

  // Day names row
  rows.push(days.map(d => Markup.button.callback(d, 'cal:ignore')));

  // First day of month (0=Sun → convert to Mon-based)
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let row: ReturnType<typeof Markup.button.callback>[] = [];

  // Empty cells before first day
  for (let i = 0; i < startOffset; i++) {
    row.push(Markup.button.callback(' ', 'cal:ignore'));
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const isPast = date < today;
    const label = isPast ? `·` : `${day}`;
    const data  = isPast ? 'cal:ignore' : `cal:pick:${year}:${month}:${day}`;
    row.push(Markup.button.callback(label, data));

    if (row.length === 7) {
      rows.push(row);
      row = [];
    }
  }

  if (row.length > 0) {
    while (row.length < 7) row.push(Markup.button.callback(' ', 'cal:ignore'));
    rows.push(row);
  }

  return Markup.inlineKeyboard(rows);
}

export function buildFlightCalendar(year: number, month: number, lang = 'uz', prefix = 'fcal') {
  const days   = lang === 'ru' ? DAYS_RU   : lang === 'en' ? DAYS_EN   : DAYS_UZ;
  const months = lang === 'ru' ? MONTHS_RU : lang === 'en' ? MONTHS_EN : MONTHS_UZ;
  const title  = `${months[month]} ${year}`;
  const today  = new Date(); today.setHours(0,0,0,0);

  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear  = month === 0 ? year - 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear  = month === 11 ? year + 1 : year;

  const rows: ReturnType<typeof Markup.button.callback>[][] = [];
  rows.push([
    Markup.button.callback('◀️', `${prefix}:nav:${prevYear}:${prevMonth}`),
    Markup.button.callback(`📅 ${title}`, `${prefix}:ignore`),
    Markup.button.callback('▶️', `${prefix}:nav:${nextYear}:${nextMonth}`),
  ]);
  rows.push(days.map(d => Markup.button.callback(d, `${prefix}:ignore`)));

  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let row: ReturnType<typeof Markup.button.callback>[] = [];

  for (let i = 0; i < startOffset; i++) row.push(Markup.button.callback(' ', `${prefix}:ignore`));
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const isPast = date < today;
    row.push(Markup.button.callback(isPast ? '·' : `${day}`, isPast ? `${prefix}:ignore` : `${prefix}:pick:${year}:${month}:${day}`));
    if (row.length === 7) { rows.push(row); row = []; }
  }
  if (row.length > 0) {
    while (row.length < 7) row.push(Markup.button.callback(' ', `${prefix}:ignore`));
    rows.push(row);
  }

  const cancel = lang === 'ru' ? '❌ Отмена' : lang === 'en' ? '❌ Cancel' : '❌ Bekor qilish';
  rows.push([Markup.button.callback('◀️ Orqaga', 'f:back'), Markup.button.callback(cancel, 'f:cancel')]);

  return Markup.inlineKeyboard(rows);
}

export function formatPickedDate(year: number, month: number, day: number, lang = 'uz') {
  const months = lang === 'ru' ? MONTHS_RU : lang === 'en' ? MONTHS_EN : MONTHS_UZ;
  return `${day} ${months[month]} ${year}`;
}
