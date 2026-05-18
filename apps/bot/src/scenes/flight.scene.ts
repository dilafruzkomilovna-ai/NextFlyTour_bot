import { Scenes, Markup } from 'telegraf';
import { Lang } from '../i18n';
import { config } from '../config';
import { buildFlightCalendar, formatPickedDate } from '../utils/calendar';

type BotContext = Scenes.SceneContext;

// ── Cursor map ────────────────────────────────────────────────────
// 1=from(text) 2=to(text) 3=trip_type 4=depart_date 5=return_date 6=class 7=adults 8=children

// ── Keyboards ────────────────────────────────────────────────────

function fNavRow(lang: Lang, showBack = true) {
  const cancel = lang === 'ru' ? '❌ Отмена' : lang === 'en' ? '❌ Cancel' : '❌ Bekor qilish';
  const row: any[] = [];
  if (showBack) row.push(Markup.button.callback('◀️ Orqaga', 'f:back'));
  row.push(Markup.button.callback(cancel, 'f:cancel'));
  return row;
}

function tripTypeKeyboard(lang: Lang) {
  const oneWay    = lang === 'ru' ? '➡️ В одну сторону' : lang === 'en' ? '➡️ One-way'    : '➡️ Bir tomonlama';
  const roundTrip = lang === 'ru' ? '🔄 Туда и обратно'  : lang === 'en' ? '🔄 Round-trip' : '🔄 Ikki tomonlama (tuda i obratno)';
  return Markup.inlineKeyboard([
    [Markup.button.callback(oneWay, 'f:type:one')],
    [Markup.button.callback(roundTrip, 'f:type:round')],
    fNavRow(lang, true),
  ]);
}

function classKeyboard(lang: Lang) {
  return Markup.inlineKeyboard([
    [Markup.button.callback('💺 Ekonom', 'f:class:economy'), Markup.button.callback('✨ Biznes', 'f:class:business')],
    fNavRow(lang, true),
  ]);
}

function peopleKeyboard(type: 'adults' | 'children', lang: Lang) {
  const max = 9, min = type === 'children' ? 0 : 1;
  const rows: any[][] = [];
  let nums: any[] = [];
  for (let i = min; i <= max; i++) {
    nums.push(Markup.button.callback(String(i), `f:people:${type}:${i}`));
    if (nums.length === 5) { rows.push([...nums]); nums = []; }
  }
  if (nums.length) rows.push([...nums]);
  rows.push(fNavRow(lang, true));
  return Markup.inlineKeyboard(rows);
}

// ── Steps ────────────────────────────────────────────────────────

async function step_askFrom(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru'
    ? '🛫 <b>Откуда летите?</b>\n<i>Shahar yoki mamlakatni yozing:</i>'
    : lang === 'en' ? '🛫 <b>Flying from?</b>\n<i>Enter city or country:</i>'
    : '🛫 <b>Qayerdan uchmoqchisiz?</b>\n<i>Shahar yoki mamlakatni yozing:</i>';
  await ctx.reply(label, {
    parse_mode: 'HTML',
    ...Markup.inlineKeyboard([fNavRow(lang, false)]),
  });
}

async function step_askTo(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru'
    ? '🛬 <b>Куда летите?</b>\n<i>Shahar yoki mamlakatni yozing:</i>'
    : lang === 'en' ? '🛬 <b>Flying to?</b>\n<i>Enter city or country:</i>'
    : '🛬 <b>Qayerga uchmoqchisiz?</b>\n<i>Shahar yoki mamlakatni yozing:</i>';
  await ctx.reply(label, {
    parse_mode: 'HTML',
    ...Markup.inlineKeyboard([fNavRow(lang, true)]),
  });
}

async function step_askTripType(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '🔄 <b>Yo\'nalish turi:</b>'
    : lang === 'en' ? '🔄 <b>Trip type:</b>'
    : '🔄 <b>Yo\'nalish turini tanlang:</b>';
  await ctx.reply(label, { parse_mode: 'HTML', ...tripTypeKeyboard(lang) });
}

async function step_askDepartDate(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '📅 <b>Uchish sanasi:</b>'
    : lang === 'en' ? '📅 <b>Departure date:</b>'
    : '📅 <b>Jo\'nash sanasi:</b>';
  const now = new Date();
  await ctx.reply(label, {
    parse_mode: 'HTML',
    ...buildFlightCalendar(now.getFullYear(), now.getMonth(), lang, 'fd'),
  });
}

async function step_askReturnDate(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '📅 <b>Qaytish sanasi:</b>'
    : lang === 'en' ? '📅 <b>Return date:</b>'
    : '📅 <b>Qaytish sanasi:</b>';
  const now = new Date();
  await ctx.reply(label, {
    parse_mode: 'HTML',
    ...buildFlightCalendar(now.getFullYear(), now.getMonth(), lang, 'fr'),
  });
}

async function step_askClass(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '💺 <b>Uchish klassi:</b>'
    : lang === 'en' ? '💺 <b>Travel class:</b>'
    : '💺 <b>Uchish klassini tanlang:</b>';
  await ctx.reply(label, { parse_mode: 'HTML', ...classKeyboard(lang) });
}

async function step_askAdults(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '👨‍👩‍👧 <b>Взрослые</b> (12+ лет):'
    : lang === 'en' ? '👨‍👩‍👧 <b>Adults</b> (12+):'
    : '👨‍👩‍👧 <b>Kattalar soni</b> (12+ yosh):';
  await ctx.reply(label, { parse_mode: 'HTML', ...peopleKeyboard('adults', lang) });
}

async function step_askChildren(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '👶 <b>Дети</b> (0–11 лет):'
    : lang === 'en' ? '👶 <b>Children</b> (0–11):'
    : '👶 <b>Bolalar soni</b> (0–11 yosh):';
  await ctx.reply(label, { parse_mode: 'HTML', ...peopleKeyboard('children', lang) });
}

async function sendConfirm(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const s = ctx.wizard.state;
  const tripStr = s.tripType === 'round'
    ? (lang === 'ru' ? '🔄 Туда и обратно' : lang === 'en' ? '🔄 Round-trip' : '🔄 Ikki tomonlama')
    : (lang === 'ru' ? '➡️ В одну сторону' : lang === 'en' ? '➡️ One-way' : '➡️ Bir tomonlama');
  const classStr = s.flightClass === 'business' ? '✨ Biznes' : '💺 Ekonom';
  const peopleStr = lang === 'ru' ? `${s.adults} взр. + ${s.children} дет.`
    : lang === 'en' ? `${s.adults} adults + ${s.children} children`
    : `${s.adults} katta + ${s.children} bola`;
  const returnLine = s.tripType === 'round'
    ? (lang === 'ru' ? `\n📅 Qaytish: ${s.returnDate}` : lang === 'en' ? `\n📅 Return: ${s.returnDate}` : `\n📅 Qaytish: ${s.returnDate}`)
    : '';
  const backMenuLabel = lang === 'ru' ? '🏠 Главное меню' : lang === 'en' ? '🏠 Main menu' : '🏠 Asosiy menyu';

  const text = lang === 'ru'
    ? `✅ <b>Заявка принята!</b>\n\n🛫 Откуда: ${s.from}\n🛬 Куда: ${s.to}\n${tripStr}\n📅 Uchish: ${s.departDate}${returnLine}\n${classStr}\n👥 Yo'lovchilar: ${peopleStr}\n\n⏳ Menejerimiz 30 daqiqa ichida bog'lanadi!`
    : lang === 'en'
    ? `✅ <b>Request received!</b>\n\n🛫 From: ${s.from}\n🛬 To: ${s.to}\n${tripStr}\n📅 Departure: ${s.departDate}${returnLine}\n${classStr}\n👥 Passengers: ${peopleStr}\n\n⏳ Our manager will contact you within 30 minutes!`
    : `✅ <b>Arizangiz qabul qilindi!</b>\n\n🛫 Qayerdan: ${s.from}\n🛬 Qayerga: ${s.to}\n${tripStr}\n📅 Jo'nash: ${s.departDate}${returnLine}\n${classStr}\n👥 Yo'lovchilar: ${peopleStr}\n\n⏳ Menejerimiz 30 daqiqa ichida siz bilan bog'lanadi!`;

  await ctx.reply(text, {
    parse_mode: 'HTML',
    ...Markup.inlineKeyboard([[Markup.button.callback(backMenuLabel, 'back:menu')]]),
  });

  if (config.adminNotifyId) {
    const adminMsg = `✈️ <b>AVIACHIPTA ARIZA!</b>\n\n🛫 ${s.from} → 🛬 ${s.to}\n${tripStr}\n📅 Jo'nash: ${s.departDate}${s.tripType === 'round' ? `\n📅 Qaytish: ${s.returnDate}` : ''}\n${classStr}\n👥 ${peopleStr}\n🌐 ${lang}\n👤 @${ctx.from?.username ?? 'yo\'q'}`;
    await ctx.telegram.sendMessage(config.adminNotifyId, adminMsg, { parse_mode: 'HTML' }).catch(() => {});
  }
}

// ── WizardScene ──────────────────────────────────────────────────

export const flightScene = new Scenes.WizardScene<BotContext>(
  'flight',
  // step 0: Ask from — cursor becomes 1 after wizard.next()
  async (ctx) => {
    (ctx as any).wizard.state.lang = (ctx as any).session?.lang ?? 'uz';
    await step_askFrom(ctx);
    return (ctx as any).wizard.next();
  },
  // step 1 (cursor=1): Got from → ask to — cursor becomes 2 after wizard.next()
  async (ctx) => {
    const msg = (ctx as any).message?.text; if (!msg) return;
    (ctx as any).wizard.state.from = msg;
    await step_askTo(ctx);
    return (ctx as any).wizard.next();
  },
  // step 2 (cursor=2): Got to → ask trip type — cursor set to 3
  async (ctx) => {
    const msg = (ctx as any).message?.text; if (!msg) return;
    (ctx as any).wizard.state.to = msg;
    await step_askTripType(ctx);
    (ctx as any).wizard.cursor = 3;
  },
  // steps 3–8: action-based placeholders
  async (ctx) => {}, async (ctx) => {}, async (ctx) => {},
  async (ctx) => {}, async (ctx) => {}, async (ctx) => {},
);

// ── Cancel / Back ─────────────────────────────────────────────────

flightScene.action('f:cancel', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.scene.leave();
});

flightScene.action('f:back', async (ctx) => {
  await ctx.answerCbQuery();
  const cursor = (ctx as any).wizard.cursor;

  // cursor=2: at "to" input → re-show "from" prompt, go back to step 1
  if (cursor === 2) {
    (ctx as any).wizard.cursor = 1;
    await step_askFrom(ctx);
    return;
  }
  // cursor=3: trip type → back to "to" input, go to step 2
  if (cursor === 3) {
    (ctx as any).wizard.cursor = 2;
    await step_askTo(ctx);
    return;
  }
  if (cursor === 4) { await step_askTripType(ctx);  (ctx as any).wizard.cursor = 3; return; }
  if (cursor === 5) { await step_askDepartDate(ctx); (ctx as any).wizard.cursor = 4; return; }
  if (cursor === 6) {
    if ((ctx as any).wizard.state.tripType === 'round') {
      await step_askReturnDate(ctx); (ctx as any).wizard.cursor = 5;
    } else {
      await step_askDepartDate(ctx); (ctx as any).wizard.cursor = 4;
    }
    return;
  }
  if (cursor === 7) { await step_askClass(ctx);  (ctx as any).wizard.cursor = 6; return; }
  if (cursor === 8) { await step_askAdults(ctx); (ctx as any).wizard.cursor = 7; return; }
  await ctx.scene.leave();
});

// ── Trip type ─────────────────────────────────────────────────────

flightScene.action(/^f:type:(one|round)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const type = String(ctx.match[1]) as 'one' | 'round';
  (ctx as any).wizard.state.tripType = type;
  const label = type === 'round'
    ? (lang === 'ru' ? '✅ Туда и обратно' : lang === 'en' ? '✅ Round-trip' : '✅ Ikki tomonlama')
    : (lang === 'ru' ? '✅ В одну сторону' : lang === 'en' ? '✅ One-way' : '✅ Bir tomonlama');
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await step_askDepartDate(ctx);
  (ctx as any).wizard.cursor = 4;
});

// ── Departure calendar ────────────────────────────────────────────

flightScene.action(/^fd:nav:(\d+):(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  await ctx.editMessageReplyMarkup(buildFlightCalendar(parseInt(String(ctx.match[1])), parseInt(String(ctx.match[2])), lang, 'fd').reply_markup);
});

flightScene.action('fd:ignore', async (ctx) => { await ctx.answerCbQuery(); });

flightScene.action(/^fd:pick:(\d+):(\d+):(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const formatted = formatPickedDate(parseInt(String(ctx.match[1])), parseInt(String(ctx.match[2])), parseInt(String(ctx.match[3])), lang);
  (ctx as any).wizard.state.departDate = formatted;
  const label = lang === 'ru' ? `✅ Uchish: ${formatted}` : lang === 'en' ? `✅ Departure: ${formatted}` : `✅ Jo'nash: ${formatted}`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  if ((ctx as any).wizard.state.tripType === 'round') {
    await step_askReturnDate(ctx);
    (ctx as any).wizard.cursor = 5;
  } else {
    await step_askClass(ctx);
    (ctx as any).wizard.cursor = 6;
  }
});

// ── Return calendar ───────────────────────────────────────────────

flightScene.action(/^fr:nav:(\d+):(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  await ctx.editMessageReplyMarkup(buildFlightCalendar(parseInt(String(ctx.match[1])), parseInt(String(ctx.match[2])), lang, 'fr').reply_markup);
});

flightScene.action('fr:ignore', async (ctx) => { await ctx.answerCbQuery(); });

flightScene.action(/^fr:pick:(\d+):(\d+):(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const formatted = formatPickedDate(parseInt(String(ctx.match[1])), parseInt(String(ctx.match[2])), parseInt(String(ctx.match[3])), lang);
  (ctx as any).wizard.state.returnDate = formatted;
  const label = lang === 'ru' ? `✅ Qaytish: ${formatted}` : lang === 'en' ? `✅ Return: ${formatted}` : `✅ Qaytish: ${formatted}`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await step_askClass(ctx);
  (ctx as any).wizard.cursor = 6;
});

// ── Class ─────────────────────────────────────────────────────────

flightScene.action(/^f:class:(economy|business)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const cls = String(ctx.match[1]) as 'economy' | 'business';
  (ctx as any).wizard.state.flightClass = cls;
  const label = cls === 'business' ? '✅ ✨ Biznes' : '✅ 💺 Ekonom';
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await step_askAdults(ctx);
  (ctx as any).wizard.cursor = 7;
});

// ── Adults ────────────────────────────────────────────────────────

flightScene.action(/^f:people:adults:(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const n = String(ctx.match[1]);
  (ctx as any).wizard.state.adults = parseInt(n);
  const label = lang === 'ru' ? `✅ Взрослых: ${n}` : lang === 'en' ? `✅ Adults: ${n}` : `✅ Kattalar: ${n}`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await step_askChildren(ctx);
  (ctx as any).wizard.cursor = 8;
});

// ── Children → confirm ────────────────────────────────────────────

flightScene.action(/^f:people:children:(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const n = String(ctx.match[1]);
  (ctx as any).wizard.state.children = parseInt(n);
  const label = lang === 'ru' ? `✅ Детей: ${n}` : lang === 'en' ? `✅ Children: ${n}` : `✅ Bolalar: ${n}`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await sendConfirm(ctx);
  return ctx.scene.leave();
});

// ── back:menu ─────────────────────────────────────────────────────

flightScene.action('back:menu', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.scene.leave();
});
