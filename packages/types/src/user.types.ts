import type { BaseEntity, Locale, Currency } from './common.types';

export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BANNED' | 'PENDING';

export interface User extends BaseEntity {
  telegramId: string;
  username?: string | null;
  firstName: string;
  lastName?: string | null;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  locale: Locale;
  currency: Currency;
  role: UserRole;
  status: UserStatus;
  referralCode: string;
  referredById?: string | null;
  isPremium: boolean;
  lastActiveAt: Date;
  metadata?: Record<string, unknown> | null;
}

export interface UserProfile extends User {
  referralCount: number;
  totalSpent: number;
  subscriptionStatus?: string | null;
}

export interface CreateUserDto {
  telegramId: string;
  username?: string;
  firstName: string;
  lastName?: string;
  locale?: Locale;
  currency?: Currency;
  referralCode?: string;
}

export interface UpdateUserDto {
  username?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  locale?: Locale;
  currency?: Currency;
  avatarUrl?: string;
}

export interface BanUserDto {
  userId: string;
  reason: string;
  expiresAt?: Date;
}

export interface UserFilters {
  role?: UserRole;
  status?: UserStatus;
  locale?: Locale;
  isPremium?: boolean;
  search?: string;
}
