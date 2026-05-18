import type { Locale } from './common.types';

export type NotificationType =
  | 'SYSTEM'
  | 'PAYMENT'
  | 'SUBSCRIPTION'
  | 'AI'
  | 'REFERRAL'
  | 'BROADCAST'
  | 'ALERT';

export type NotificationStatus = 'PENDING' | 'SENT' | 'FAILED' | 'CANCELLED';

export type NotificationChannel = 'TELEGRAM' | 'EMAIL' | 'PUSH';

export interface Notification {
  id: string;
  userId?: string | null;
  type: NotificationType;
  channel: NotificationChannel;
  status: NotificationStatus;
  title?: string | null;
  body: string;
  metadata?: Record<string, unknown> | null;
  scheduledAt?: Date | null;
  sentAt?: Date | null;
  error?: string | null;
  retryCount: number;
  createdAt: Date;
}

export interface BroadcastDto {
  message: string;
  locale?: Locale;
  targetRole?: string;
  targetSubscription?: string;
  scheduledAt?: Date;
  keyboard?: string;
}

export interface NotificationPayload {
  userId: string;
  type: NotificationType;
  channel: NotificationChannel;
  title?: string;
  body: string;
  metadata?: Record<string, unknown>;
  scheduledAt?: Date;
}
