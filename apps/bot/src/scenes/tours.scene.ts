import { Scenes, Markup } from 'telegraf';
import { TOURS, getTour } from '../data/tours';
import { t, Lang } from '../i18n';

type BotContext = Scenes.SceneContext & { lang?: Lang };

export const toursScene = new Scenes.BaseScene<BotContext>('tours');

toursScene.enter(async (ctx) => {
  const lang = (ctx as any).session?.lang ?? 'uz';
  const i18n = t(lang);
  const buttons = TOURS.map(tour => [
    Markup.button.callback(
      `${tour.emoji} ${lang === 'ru' ? tour.name_ru : lang === 'en' ? tour.name_en : tour.name_uz}`,
      `tour:${tour.id}`
    )
  ]);
  buttons.push([Markup.button.callback(i18n.tours.back, 'back:menu')]);

  await ctx.reply(i18n.tours.title, {
    parse_mode: 'HTML',
    ...Markup.inlineKeyboard(buttons),
  });
});

toursScene.action(/^tour:(.+)$/, async (ctx) => {
  const lang: Lang = (ctx as any).session?.lang ?? 'uz';
  const i18n = t(lang);
  const tourId = ctx.match[1];
  const tour = getTour(tourId);
  if (!tour) return ctx.answerCbQuery();

  const tourData = {
    name: lang === 'ru' ? tour.name_ru : lang === 'en' ? tour.name_en : tour.name_uz,
    country: lang === 'ru' ? tour.country_ru : lang === 'en' ? tour.country_en : tour.country_uz,
    days: tour.days,
    nights: tour.nights,
    price: lang === 'en' ? tour.price_usd : tour.price_uzs,
    includes: lang === 'ru' ? tour.includes_ru : lang === 'en' ? tour.includes_en : tour.includes_uz,
    nextDate: lang === 'ru' ? tour.nextDate_ru : lang === 'en' ? tour.nextDate_en : tour.nextDate_uz,
  };

  const keyboard = Markup.inlineKeyboard([
    [Markup.button.callback(i18n.tours.book, `book:${tourId}`)],
    [Markup.button.callback(i18n.tours.all, 'back:tours')],
    [Markup.button.callback(i18n.tours.back, 'back:menu')],
  ]);

  await ctx.answerCbQuery();

  await ctx.replyWithPhoto(tour.photo, {
    caption: i18n.tours.detail(tourData),
    parse_mode: 'HTML',
    ...keyboard,
  }).catch(async () => {
    // Foto yuklanmasa, oddiy matn ko'rsatamiz
    await ctx.reply(i18n.tours.detail(tourData), {
      parse_mode: 'HTML',
      ...keyboard,
    });
  });
});

toursScene.action('back:tours', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.deleteMessage().catch(() => {});
  await ctx.scene.reenter();
});

toursScene.action('back:menu', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.deleteMessage().catch(() => {});
  const lang: Lang = (ctx as any).session?.lang ?? 'uz';
  const i18n = t(lang);
  await ctx.reply(i18n.welcome, {
    parse_mode: 'HTML',
    ...Markup.keyboard([
      [i18n.menu.tours, '✈️ Aviachiptalar'],
      [i18n.menu.contact, i18n.menu.lang],
      ['🏠 Bosh menyu'],
    ]).resize(),
  });
  await ctx.scene.leave();
});

toursScene.action(/^book:(.+)$/, async (ctx) => {
  await ctx.answerCbQuery();
  const tourId = ctx.match[1];
  (ctx as any).session.bookingTourId = tourId;
  await ctx.scene.enter('booking');
});
