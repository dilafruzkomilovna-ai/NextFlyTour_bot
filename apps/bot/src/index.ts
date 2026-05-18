import { createBot } from './bot';

async function main() {
  const bot = createBot();
  await bot.telegram.deleteWebhook();
  await bot.telegram.setMyCommands([
    { command: 'start', description: '🏠 Botni boshlash' },
    { command: 'menu',  description: '🏠 Asosiy menyu' },
  ]);
  console.log('🚀 NextFly Tour bot ishga tushmoqda...');
  await bot.launch();
  console.log('✅ Bot ishlayapti!');
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
  process.once('SIGINT', () => bot.stop('SIGINT'));
}

main().catch(err => {
  console.error('Bot xatosi:', err);
  process.exit(1);
});
