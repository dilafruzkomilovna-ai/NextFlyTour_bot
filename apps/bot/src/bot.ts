import { Telegraf, Scenes, session, Markup } from 'telegraf';
import { config } from './config';
import { toursScene } from './scenes/tours.scene';
import { bookingScene } from './scenes/booking.scene';
import { flightScene } from './scenes/flight.scene';
import { t, Lang } from './i18n';

type BotContext = Scenes.SceneContext & {
  session: Scenes.SceneSession & { lang?: Lang; bookingTourId?: string };
};

export function createBot() {
  const bot = new Telegraf<BotContext>(config.botToken);

  // Session (in-memory for simplicity)
  bot.use(session());

  // Scenes
  const stage = new Scenes.Stage<BotContext>([toursScene, bookingScene, flightScene]);
  bot.use(stage.middleware());

  // Persistent bottom keyboard
  function replyKeyboard(i18n: ReturnType<typeof t>) {
    const homeBtn = i18n.menu.home ?? '🏠 Bosh menyu';
    return Markup.keyboard([
      [i18n.menu.tours, '✈️ Aviachiptalar'],
      [i18n.menu.contact, i18n.menu.lang],
      [homeBtn],
    ]).resize();
  }

  // "🏠 Bosh menyu" tugmasini ISTALGAN joyda ushlash (sceneda ham ishlaydi)
  bot.hears([/🏠/, /Bosh menyu|Главное меню|Main menu/], async (ctx) => {
    await ctx.scene.leave().catch(() => {});
    await sendMainMenu(ctx);
  });

  // /start ham sceneni tozalaydi


  // Helper: send main menu
  async function sendMainMenu(ctx: BotContext) {
    const lang: Lang = ctx.session?.lang ?? 'uz';
    const i18n = t(lang);
    const name = (ctx.from?.first_name ?? '') + ((ctx.from?.last_name ?? '') ? ` ${ctx.from?.last_name}` : '');
    const greeting = name
      ? (lang === 'ru' ? `Здравствуйте, <b>${name}</b>! 👋` : lang === 'en' ? `Hello, <b>${name}</b>! 👋` : `Salom, <b>${name}</b>! 👋`)
      : '👋';
    await ctx.reply(`${i18n.welcome}\n\n${greeting}\n\n${lang === 'ru' ? 'Выберите нужный раздел 👇' : lang === 'en' ? 'Choose a section below 👇' : 'Quyidagi bo\'limni tanlang 👇'}`, {
      parse_mode: 'HTML',
      ...replyKeyboard(i18n),
    });
  }

  // /start command — session va sceneni tozalab qayta boshlaydi
  bot.start(async (ctx) => {
    await ctx.scene.leave().catch(() => {});
    ctx.session = {} as any;
    await sendMainMenu(ctx);
  });

  // Main menu actions
  bot.action('menu:tours', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.scene.enter('tours');
  });

  bot.action('menu:booking', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.scene.enter('booking');
  });

  bot.action('menu:contact', async (ctx) => {
    await ctx.answerCbQuery();
    const lang: Lang = ctx.session?.lang ?? 'uz';
    const i18n = t(lang);
    await ctx.reply(i18n.contact, {
      parse_mode: 'HTML',
      ...Markup.inlineKeyboard([[Markup.button.callback(i18n.tours.back, 'menu:main')]]),
    });
  });

  bot.action('menu:lang', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply('🌐 Tilni tanlang / Выберите язык / Select language:', {
      ...Markup.inlineKeyboard([
        [Markup.button.callback('🇺🇿 O\'zbek', 'lang:uz')],
        [Markup.button.callback('🇷🇺 Русский', 'lang:ru')],
        [Markup.button.callback('🇬🇧 English', 'lang:en')],
      ]),
    });
  });

  bot.action('menu:main', async (ctx) => {
    await ctx.answerCbQuery();
    await sendMainMenu(ctx);
  });

  // Global "back to menu" — scene ichidan ham, tashqaridan ham ishlaydi
  bot.action('back:menu', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.scene.leave().catch(() => {});
    await sendMainMenu(ctx);
  });

  // Language switch
  bot.action(/^lang:(uz|ru|en)$/, async (ctx) => {
    const lang = ctx.match[1] as Lang;
    if (!ctx.session) ctx.session = {} as any;
    ctx.session.lang = lang;
    await ctx.answerCbQuery();
    await ctx.reply(t(lang).lang_changed);
    await sendMainMenu(ctx);
  });

  // Reply keyboard button handlers
  bot.hears([/🗺/, /Turlar|Каталог|Tours/], async (ctx) => {
    await ctx.scene.enter('tours');
  });
  bot.hears([/📋/, /Buyurtma|Заявка|Book/], async (ctx) => {
    await ctx.scene.enter('booking');
  });
  bot.hears([/✈️/, /Aviachipta/], async (ctx) => {
    await ctx.scene.enter('flight');
  });
  bot.hears([/📞/, /Bog'lanish|Контакт|Contact/], async (ctx) => {
    const lang: Lang = ctx.session?.lang ?? 'uz';
    await ctx.reply(t(lang).contact, { parse_mode: 'HTML' });
  });
  bot.hears([/🌐/, /Til|Язык|Language/], async (ctx) => {
    await ctx.reply('🌐 Tilni tanlang / Выберите язык / Select language:', {
      ...Markup.inlineKeyboard([
        [Markup.button.callback('🇺🇿 O\'zbek', 'lang:uz')],
        [Markup.button.callback('🇷🇺 Русский', 'lang:ru')],
        [Markup.button.callback('🇬🇧 English', 'lang:en')],
      ]),
    });
  });

  // Any other text → show main menu
  bot.on('text', async (ctx) => {
    await sendMainMenu(ctx);
  });

  // Fallback: eski yoki scene tashqarisidagi tugmalar uchun spinnerni to'xtatish
  bot.on('callback_query', async (ctx) => {
    await ctx.answerCbQuery().catch(() => {});
  });

  bot.catch((err: any, ctx) => {
    console.error('Bot error:', err?.message ?? err);
  });

  return bot;
}
