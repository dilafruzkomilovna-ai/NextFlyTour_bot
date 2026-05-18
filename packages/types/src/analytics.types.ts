export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  totalRevenue: number;
  revenueToday: number;
  revenueThisMonth: number;
  activeSubscriptions: number;
  aiRequestsToday: number;
  aiRequestsThisMonth: number;
  botMessagesToday: number;
}

export interface UserGrowthData {
  date: string;
  newUsers: number;
  activeUsers: number;
  churnedUsers: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  currency: string;
  transactionCount: number;
}

export interface BotUsageData {
  date: string;
  messages: number;
  uniqueUsers: number;
  commands: Record<string, number>;
}

export interface RetentionData {
  cohortDate: string;
  day1: number;
  day7: number;
  day30: number;
  day90: number;
}

export interface AnalyticsEvent {
  id: string;
  userId?: string | null;
  event: string;
  properties?: Record<string, unknown> | null;
  sessionId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}
