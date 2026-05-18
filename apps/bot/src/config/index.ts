import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

export const config = {
  botToken: process.env['TELEGRAM_BOT_TOKEN'] ?? '',
  adminIds: (process.env['TELEGRAM_ADMIN_IDS'] ?? '').split(',').map(s => s.trim()).filter(Boolean),
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  adminNotifyId: process.env['TELEGRAM_ADMIN_IDS']?.split(',')[0]?.trim() ?? '',
};

if (!config.botToken) throw new Error('TELEGRAM_BOT_TOKEN is required');
