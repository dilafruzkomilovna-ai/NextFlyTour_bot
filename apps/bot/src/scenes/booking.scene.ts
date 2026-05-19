import { Scenes, Markup } from 'telegraf';
import { t, Lang } from '../i18n';
import { getTour, TOURS } from '../data/tours';
import { config } from '../config';
import { buildCalendar, formatPickedDate } from '../utils/calendar';

type BotContext = Scenes.SceneContext;
type I18n = ReturnType<typeof t>;

// ── Send or Edit ─────────────────────────────────────────────────

async function sendOrEdit(ctx: any, text: string, keyboard: ReturnType<typeof Markup.inlineKeyboard>) {
  const msgId = ctx.wizard?.state?.msgId;
  if (msgId) {
    try {
      await ctx.telegram.editMessageText(ctx.chat.id, msgId, undefined, text, {
        parse_mode: 'HTML',
        reply_markup: keyboard.reply_markup,
      });
      return;
    } catch (e: any) {
      if (e?.description?.includes('message is not modified')) return;
    }
  }
  const sent = await ctx.reply(text, { parse_mode: 'HTML', ...keyboard });
  if (ctx.wizard?.state) ctx.wizard.state.msgId = sent.message_id;
}

// ── Progress ─────────────────────────────────────────────────────

function progress(step: number, total: number): string {
  return '▰'.repeat(step) + '▱'.repeat(total - step) + `  <i>${step}/${total}</i>\n\n`;
}

// ── Keyboards ────────────────────────────────────────────────────

function navButtons(i18n: I18n, showBack = true) {
  const row: any[] = [];
  if (showBack) row.push(Markup.button.callback('◀️ Orqaga', 'nav:back'));
  row.push(Markup.button.callback(i18n.booking.cancel, 'nav:cancel'));
  return row;
}

function navRow(lang: Lang, showBack = true) {
  const cancel = lang === 'ru' ? '❌ Отмена' : lang === 'en' ? '❌ Cancel' : '❌ Bekor qilish';
  const row: any[] = [];
  if (showBack) row.push(Markup.button.callback('◀️ Orqaga', 'nav:back'));
  row.push(Markup.button.callback(cancel, 'nav:cancel'));
  return row;
}

function phoneKeyboard(lang: Lang) {
  const shareLabel  = lang === 'ru' ? '📱 Поделиться номером'  : lang === 'en' ? '📱 Share my number'      : '📱 Raqamimni ulashish';
  const manualLabel = lang === 'ru' ? '✏️ Ввести другой номер' : lang === 'en' ? '✏️ Enter another number' : '✏️ Boshqa raqam kiritish';
  const cancelLabel = lang === 'ru' ? '❌ Отмена'              : lang === 'en' ? '❌ Cancel'                : '❌ Bekor qilish';
  return {
    shareLabel, manualLabel, cancelLabel,
    kb: Markup.keyboard([
      [Markup.button.contactRequest(shareLabel)],
      [manualLabel],
      [cancelLabel],
    ]).resize().oneTime(),
  };
}

function manualPhoneKeyboard(lang: Lang) {
  const backLabel   = lang === 'ru' ? '◀️ Назад'  : lang === 'en' ? '◀️ Back'   : '◀️ Orqaga';
  const cancelLabel = lang === 'ru' ? '❌ Отмена' : lang === 'en' ? '❌ Cancel'  : '❌ Bekor qilish';
  return {
    backLabel, cancelLabel,
    kb: Markup.keyboard([[backLabel], [cancelLabel]]).resize().oneTime(),
  };
}

function cityKeyboard(tourId: string, lang: Lang) {
  const tour = getTour(tourId);
  const rows: any[][] = (tour?.cities ?? []).map((city: string) => [
    Markup.button.callback(`🏙 ${city}`, `pick:city:${city}`),
  ]);
  rows.push(navRow(lang, true));
  return Markup.inlineKeyboard(rows);
}

function starsKeyboard(lang: Lang) {
  return Markup.inlineKeyboard([
    [Markup.button.callback('⭐⭐', 'pick:stars:2'), Markup.button.callback('⭐⭐⭐', 'pick:stars:3')],
    [Markup.button.callback('⭐⭐⭐⭐', 'pick:stars:4'), Markup.button.callback('⭐⭐⭐⭐⭐', 'pick:stars:5')],
    navRow(lang, true),
  ]);
}

function durationKeyboard(lang: Lang) {
  const days = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14];
  const rows: any[][] = [];
  let row: any[] = [];
  for (const d of days) {
    const lbl = lang === 'ru' ? `${d} дн.` : lang === 'en' ? `${d} days` : `${d} kun`;
    row.push(Markup.button.callback(lbl, `duration:days:${d}`));
    if (row.length === 5) { rows.push([...row]); row = []; }
  }
  if (row.length) rows.push([...row]);
  rows.push(navRow(lang, true));
  return Markup.inlineKeyboard(rows);
}

function peopleKeyboard(type: 'adults' | 'children', lang: Lang) {
  const max = 10, min = type === 'children' ? 0 : 1;
  const rows: any[][] = [];
  let nums: any[] = [];
  for (let i = min; i <= max; i++) {
    nums.push(Markup.button.callback(String(i), `people:${type}:${i}`));
    if (nums.length === 4) { rows.push([...nums]); nums = []; }
  }
  if (nums.length) rows.push([...nums]);
  rows.push(navRow(lang, true));
  return Markup.inlineKeyboard(rows);
}

// ── Steps ────────────────────────────────────────────────────────

async function step_askName(ctx: any) {
  const lang: Lang = ctx.session?.lang ?? 'uz';
  const i18n = t(lang);
  ctx.wizard.state.lang = lang;
  ctx.wizard.state.msgId = null;
  await sendOrEdit(ctx, progress(1, 9) + i18n.booking.start, Markup.inlineKeyboard([navButtons(i18n, false)]));
}

async function step_askPhone(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const i18n = t(lang);
  ctx.wizard.state.msgId = null;
  const { kb } = phoneKeyboard(lang);
  await ctx.reply(progress(2, 9) + i18n.booking.ask_phone, { parse_mode: 'HTML', ...kb });
}

async function step_askTour(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const i18n = t(lang);
  const buttons = TOURS.map((tour: any) => [
    Markup.button.callback(
      `${tour.emoji} ${lang === 'ru' ? tour.name_ru : lang === 'en' ? tour.name_en : tour.name_uz}`,
      `pick:tour:${tour.id}`
    )
  ]);
  buttons.push(navButtons(i18n));
  await sendOrEdit(ctx, progress(3, 9) + i18n.booking.ask_tour, Markup.inlineKeyboard(buttons));
}

async function step_askCity(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const tourId: string = ctx.wizard.state.tourId ?? '';
  const tour = getTour(tourId);
  const includesText = tour
    ? (lang === 'ru' ? tour.includes_ru : lang === 'en' ? tour.includes_en : tour.includes_uz)
    : '';
  const header = lang === 'ru'
    ? `📦 <b>Paketga kiradi:</b>\n${includesText}\n\n🏙 <b>Shaharni tanlang:</b>`
    : lang === 'en'
    ? `📦 <b>Package includes:</b>\n${includesText}\n\n🏙 <b>Select a city:</b>`
    : `📦 <b>Paketga kiradi:</b>\n${includesText}\n\n🏙 <b>Shaharni tanlang:</b>`;
  await sendOrEdit(ctx, progress(4, 9) + header, cityKeyboard(tourId, lang));
}

async function step_askHotelStars(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '⭐ <b>Звёздность отеля:</b>'
    : lang === 'en' ? '⭐ <b>Hotel star rating:</b>'
    : '⭐ <b>Mehmonxona yulduzini tanlang:</b>';
  await sendOrEdit(ctx, progress(5, 9) + label, starsKeyboard(lang));
}

async function step_askDate(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const i18n = t(lang);
  const now = new Date();
  await sendOrEdit(ctx, progress(6, 9) + i18n.booking.ask_date, buildCalendar(now.getFullYear(), now.getMonth(), lang));
}

async function step_askDuration(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '⏱ <b>Сколько дней?</b>'
    : lang === 'en' ? '⏱ <b>How many days?</b>'
    : '⏱ <b>Necha kun sayohat qilasiz?</b>';
  await sendOrEdit(ctx, progress(7, 9) + label, durationKeyboard(lang));
}

async function step_askAdults(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '👨‍👩‍👧 <b>Взрослые</b> (12–99 лет):'
    : lang === 'en' ? '👨‍👩‍👧 <b>Adults</b> (age 12–99):'
    : '👨‍👩‍👧 <b>Kattalar soni</b> (12–99 yosh):';
  await sendOrEdit(ctx, progress(8, 9) + label, peopleKeyboard('adults', lang));
}

async function step_askChildren(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const label = lang === 'ru' ? '👶 <b>Дети</b> (0–11 лет):'
    : lang === 'en' ? '👶 <b>Children</b> (0–11.99):'
    : '👶 <b>Bolalar soni</b> (0–11,99 yosh):';
  await sendOrEdit(ctx, progress(9, 9) + label, peopleKeyboard('children', lang));
}

async function sendConfirm(ctx: any) {
  const lang: Lang = ctx.wizard.state.lang ?? 'uz';
  const i18n = t(lang);
  const s = ctx.wizard.state;
  const starsStr = '⭐'.repeat(s.stars ?? 0);
  const durationStr = lang === 'ru' ? `${s.duration} дней`
    : lang === 'en' ? `${s.duration} days`
    : `${s.duration} kun`;
  const peopleStr = lang === 'ru' ? `${s.adults} взр. + ${s.children} дет.`
    : lang === 'en' ? `${s.adults} adults + ${s.children} children`
    : `${s.adults} katta + ${s.children} bola`;

  const bookingData = {
    name: s.name, phone: s.phone, tour: s.tour, city: s.city,
    stars: starsStr, date: s.date, duration: durationStr, people: peopleStr,
  };

  await ctx.reply(i18n.booking.confirm(bookingData), {
    parse_mode: 'HTML',
    ...Markup.inlineKeyboard([[Markup.button.callback(i18n.booking.back_menu, 'back:menu')]]),
  });

  if (config.adminNotifyId) {
    const adminMsg = `📋 <b>YANGI BUYURTMA!</b>\n\n👤 ${s.name}\n📞 ${s.phone}\n🗺 ${s.tour}\n🏙 ${s.city}\n⭐ ${starsStr}\n📅 ${s.date}\n⏱ ${durationStr}\n👥 ${peopleStr}\n🌐 ${lang}\n👤 @${ctx.from?.username ?? 'yo\'q'}`;
    await ctx.telegram.sendMessage(config.adminNotifyId, adminMsg, { parse_mode: 'HTML' }).catch(() => {});
  }
}

// ── Cursor map ────────────────────────────────────────────────────
// 0=name 1=phone_input 2=phone_step 3=tour 4=city 5=stars 6=date 7=duration 8=adults 9=children

export const bookingScene = new Scenes.WizardScene<BotContext>(
  'booking',
  // 0: Ask name
  async (ctx) => { await step_askName(ctx); return (ctx as any).wizard.next(); },
  // 1: Got name → ask phone
  async (ctx) => {
    const msg = (ctx as any).message?.text; if (!msg) return;
    (ctx as any).wizard.state.name = msg;
    await step_askPhone(ctx);
    return (ctx as any).wizard.next();
  },
  // 2: Phone step
  async (ctx) => {
    const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
    const { manualLabel, cancelLabel } = phoneKeyboard(lang);
    const contact = (ctx as any).message?.contact;
    const text = (ctx as any).message?.text ?? '';

    if (text === cancelLabel) {
      await ctx.reply('👌', { ...Markup.removeKeyboard() });
      await ctx.scene.leave(); return;
    }

    if (contact) {
      (ctx as any).wizard.state.phone = contact.phone_number;
    } else if (text === manualLabel) {
      const { kb, backLabel, cancelLabel: cl } = manualPhoneKeyboard(lang);
      const askLabel = lang === 'ru' ? '📞 Введите номер:' : lang === 'en' ? '📞 Enter phone number:' : '📞 Raqamni yozing:';
      await ctx.reply(askLabel, { ...kb });
      (ctx as any).wizard.state.awaitManualPhone = true;
      (ctx as any).wizard.state._backLabel   = backLabel;
      (ctx as any).wizard.state._cancelLabel = cl;
      return;
    } else if ((ctx as any).wizard.state.awaitManualPhone) {
      const { backLabel, cancelLabel: cl } = manualPhoneKeyboard(lang);
      if (text === cancelLabel || text === cl) {
        await ctx.reply('👌', { ...Markup.removeKeyboard() });
        await ctx.scene.leave(); return;
      }
      if (text === backLabel || text === (ctx as any).wizard.state._backLabel) {
        (ctx as any).wizard.state.awaitManualPhone = false;
        await step_askPhone(ctx); return;
      }
      (ctx as any).wizard.state.phone = text;
    } else {
      return;
    }

    (ctx as any).wizard.state.awaitManualPhone = false;
    (ctx as any).wizard.state.msgId = null;
    await ctx.reply('✅', { ...Markup.removeKeyboard() }).then((m: any) =>
      ctx.telegram.deleteMessage(m.chat.id, m.message_id).catch(() => {})
    );

    const preselectedId = (ctx as any).session?.bookingTourId;
    if (preselectedId) {
      const tour = getTour(preselectedId);
      if (tour) {
        const l = lang;
        (ctx as any).wizard.state.tour = l === 'ru' ? tour.name_ru : l === 'en' ? tour.name_en : tour.name_uz;
        (ctx as any).wizard.state.tourId = tour.id;
        (ctx as any).wizard.state.tourPreselected = true;
        await step_askCity(ctx);
        (ctx as any).wizard.cursor = 4; return;
      }
    }
    await step_askTour(ctx);
    (ctx as any).wizard.cursor = 3;
  },
  // 3–9: action-based placeholders
  async (ctx) => {}, async (ctx) => {}, async (ctx) => {}, async (ctx) => {},
  async (ctx) => {}, async (ctx) => {}, async (ctx) => {},
);

// ── Back / Cancel ────────────────────────────────────────────────
bookingScene.action('nav:cancel', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.scene.leave();
});

bookingScene.action('nav:back', async (ctx) => {
  await ctx.answerCbQuery();
  const cursor = (ctx as any).wizard.cursor;

  if (cursor === 3) { await step_askPhone(ctx); (ctx as any).wizard.cursor = 2; return; }
  if (cursor === 4) {
    if ((ctx as any).wizard.state.tourPreselected) {
      await step_askPhone(ctx); (ctx as any).wizard.cursor = 2;
    } else {
      await step_askTour(ctx); (ctx as any).wizard.cursor = 3;
    }
    return;
  }
  if (cursor === 5) { await step_askCity(ctx);       (ctx as any).wizard.cursor = 4; return; }
  if (cursor === 6) { await step_askHotelStars(ctx); (ctx as any).wizard.cursor = 5; return; }
  if (cursor === 7) { await step_askDate(ctx);        (ctx as any).wizard.cursor = 6; return; }
  if (cursor === 8) { await step_askDuration(ctx);    (ctx as any).wizard.cursor = 7; return; }
  if (cursor === 9) { await step_askAdults(ctx);      (ctx as any).wizard.cursor = 8; return; }
  await ctx.scene.leave();
});

// ── Tour picked ──────────────────────────────────────────────────
bookingScene.action(/^pick:tour:(.+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const tourId = String(ctx.match[1]);
  const tour = getTour(tourId);
  if (!tour) return;
  (ctx as any).wizard.state.tour = lang === 'ru' ? tour.name_ru : lang === 'en' ? tour.name_en : tour.name_uz;
  (ctx as any).wizard.state.tourId = tourId;
  await ctx.editMessageReplyMarkup(undefined as any).catch(() => {});
  await step_askCity(ctx);
  (ctx as any).wizard.cursor = 4;
});

// ── City picked ──────────────────────────────────────────────────
bookingScene.action(/^pick:city:(.+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const city = String(ctx.match[1]);
  (ctx as any).wizard.state.city = city;
  const label = lang === 'ru' ? `✅ Город: ${city}` : lang === 'en' ? `✅ City: ${city}` : `✅ Shahar: ${city}`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await step_askHotelStars(ctx);
  (ctx as any).wizard.cursor = 5;
});

// ── Stars picked ─────────────────────────────────────────────────
bookingScene.action(/^pick:stars:(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const n = parseInt(String(ctx.match[1]));
  (ctx as any).wizard.state.stars = n;
  const starsStr = '⭐'.repeat(n);
  const label = lang === 'ru' ? `✅ Отель: ${starsStr}` : lang === 'en' ? `✅ Hotel: ${starsStr}` : `✅ Mehmonxona: ${starsStr}`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await step_askDate(ctx);
  (ctx as any).wizard.cursor = 6;
});

// ── Calendar ─────────────────────────────────────────────────────
bookingScene.action(/^cal:(\d+):(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const y = parseInt(String(ctx.match[1]));
  const m = parseInt(String(ctx.match[2]));
  await ctx.editMessageReplyMarkup(buildCalendar(y, m, lang).reply_markup);
});

bookingScene.action('cal:ignore', async (ctx) => { await ctx.answerCbQuery(); });

bookingScene.action(/^cal:pick:(\d+):(\d+):(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const i18n = t(lang);
  const formatted = formatPickedDate(
    parseInt(String(ctx.match[1])),
    parseInt(String(ctx.match[2])),
    parseInt(String(ctx.match[3])),
    lang
  );
  (ctx as any).wizard.state.date = formatted;
  await ctx.editMessageText(`📅 ${i18n.booking.ask_date}\n\n✅ <b>${formatted}</b>`, { parse_mode: 'HTML' });
  await step_askDuration(ctx);
  (ctx as any).wizard.cursor = 7;
});

// ── Duration picked ──────────────────────────────────────────────
bookingScene.action(/^duration:days:(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const n = parseInt(String(ctx.match[1]));
  (ctx as any).wizard.state.duration = n;
  const label = lang === 'ru' ? `✅ Длительность: ${n} дней` : lang === 'en' ? `✅ Duration: ${n} days` : `✅ Muddat: ${n} kun`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await step_askAdults(ctx);
  (ctx as any).wizard.cursor = 8;
});

// ── Adults ────────────────────────────────────────────────────────
bookingScene.action(/^people:adults:(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const n = String(ctx.match[1]);
  (ctx as any).wizard.state.adults = parseInt(n);
  const label = lang === 'ru' ? `✅ Взрослых: ${n}` : lang === 'en' ? `✅ Adults: ${n}` : `✅ Kattalar: ${n}`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await step_askChildren(ctx);
  (ctx as any).wizard.cursor = 9;
});

// ── Children → confirm ────────────────────────────────────────────
bookingScene.action(/^people:children:(\d+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const lang: Lang = (ctx as any).wizard.state.lang ?? 'uz';
  const n = String(ctx.match[1]);
  (ctx as any).wizard.state.children = parseInt(n);
  const label = lang === 'ru' ? `✅ Детей: ${n}` : lang === 'en' ? `✅ Children: ${n}` : `✅ Bolalar: ${n}`;
  await ctx.editMessageText(label, { parse_mode: 'HTML' });
  await sendConfirm(ctx);
  delete (ctx as any).session?.bookingTourId;
  return ctx.scene.leave();
});

// ── back:menu ─────────────────────────────────────────────────────
bookingScene.action('back:menu', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.scene.leave();
});
