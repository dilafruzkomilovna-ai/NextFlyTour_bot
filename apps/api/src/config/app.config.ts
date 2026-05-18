import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '4000', 10),
  name: process.env.APP_NAME ?? 'NextFly',
  url: process.env.APP_URL ?? 'http://localhost:3000',
  apiUrl: process.env.API_URL ?? 'http://localhost:4000',
  adminUrl: process.env.ADMIN_URL ?? 'http://localhost:3001',
  adminSecret: process.env.ADMIN_SECRET ?? 'change-me',
  botApiKey: process.env.BOT_API_KEY ?? 'internal-bot-secret',
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? '',
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET ?? '',
  telegramAdminIds: (process.env.TELEGRAM_ADMIN_IDS ?? '').split(',').filter(Boolean),
  rateLimitTtl: parseInt(process.env.RATE_LIMIT_TTL ?? '60', 10),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),
  resendApiKey: process.env.RESEND_API_KEY ?? '',
  emailFrom: process.env.EMAIL_FROM ?? 'noreply@nextfly.uz',
  sentryDsn: process.env.SENTRY_DSN ?? '',
  logLevel: process.env.LOG_LEVEL ?? 'debug',
}));
