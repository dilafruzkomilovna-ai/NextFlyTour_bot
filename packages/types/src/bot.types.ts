import type { Locale } from './common.types';

export type SceneId =
  | 'MAIN_MENU'
  | 'PROFILE'
  | 'SETTINGS'
  | 'AI_CHAT'
  | 'SUBSCRIPTION'
  | 'REFERRAL'
  | 'PAYMENT'
  | 'SUPPORT';

export interface BotContext {
  userId: string;
  telegramId: string;
  locale: Locale;
  scene?: SceneId;
  sessionData?: Record<string, unknown>;
}

export interface BotCommand {
  command: string;
  description: string;
  locale: Locale;
}

export interface InlineKeyboardButton {
  text: string;
  callback_data?: string;
  url?: string;
  switch_inline_query?: string;
}

export type InlineKeyboard = InlineKeyboardButton[][];

export interface BotMessage {
  text: string;
  keyboard?: InlineKeyboard;
  parseMode?: 'HTML' | 'Markdown' | 'MarkdownV2';
}

export type MediaType = 'photo' | 'video' | 'document' | 'audio' | 'voice';

export interface BotMedia {
  type: MediaType;
  fileId?: string;
  fileUrl?: string;
  caption?: string;
}
