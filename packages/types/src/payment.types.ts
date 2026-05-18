import type { Currency } from './common.types';

export type PaymentProvider = 'PAYME' | 'CLICK' | 'STRIPE' | 'TELEGRAM_STARS';

export type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REFUNDED'
  | 'CANCELLED';

export type PaymentType = 'SUBSCRIPTION' | 'ONE_TIME' | 'TOP_UP';

export interface Payment {
  id: string;
  userId: string;
  provider: PaymentProvider;
  externalId?: string | null;
  type: PaymentType;
  status: PaymentStatus;
  amount: number;
  currency: Currency;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentDto {
  userId: string;
  provider: PaymentProvider;
  type: PaymentType;
  amount: number;
  currency: Currency;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface PaymeTransaction {
  id: string;
  time: number;
  amount: number;
  account: { order_id: string };
  state: number;
  reason?: number;
}

export interface ClickTransaction {
  click_trans_id: string;
  merchant_trans_id: string;
  amount: number;
  action: number;
  sign_time: string;
  sign_string: string;
}

export interface StripeCheckoutSession {
  id: string;
  url: string;
  amount: number;
  currency: string;
}
