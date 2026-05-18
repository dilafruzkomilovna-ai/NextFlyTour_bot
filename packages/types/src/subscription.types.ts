import type { Currency } from './common.types';

export type PlanId = 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE';

export type SubscriptionStatus =
  | 'ACTIVE'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'TRIAL'
  | 'PAST_DUE';

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  description: string;
  price: Record<Currency, number>;
  billingCycle: 'MONTHLY' | 'YEARLY';
  features: PlanFeature[];
  limits: PlanLimits;
  isActive: boolean;
}

export interface PlanFeature {
  key: string;
  label: string;
  included: boolean;
}

export interface PlanLimits {
  aiMessagesPerDay: number;
  aiMessagesPerMonth: number;
  storageGb: number;
  teamMembers: number;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: PlanId;
  status: SubscriptionStatus;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  trialEnd?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
