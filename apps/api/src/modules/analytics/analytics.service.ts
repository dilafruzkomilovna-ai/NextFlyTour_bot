import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      activeUsers,
      newUsersToday,
      newUsersWeek,
      revenueToday,
      revenueMonth,
      activeSubscriptions,
      aiRequestsToday,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { lastActiveAt: { gte: thirtyDaysAgo }, status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
      this.prisma.user.count({ where: { createdAt: { gte: weekStart } } }),
      this.prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: todayStart } },
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: monthStart } },
        _sum: { amount: true },
      }),
      this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      this.prisma.aiUsageLog.aggregate({
        where: { date: { gte: todayStart } },
        _sum: { requestCount: true },
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      newUsersToday,
      newUsersThisWeek: newUsersWeek,
      revenueToday: Number(revenueToday._sum.amount ?? 0),
      revenueThisMonth: Number(revenueMonth._sum.amount ?? 0),
      activeSubscriptions,
      aiRequestsToday: aiRequestsToday._sum.requestCount ?? 0,
    };
  }

  async getUserGrowth(days = 30) {
    const dates: { date: string; newUsers: number; activeUsers: number }[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);

      const [newUsers, activeUsers] = await Promise.all([
        this.prisma.user.count({ where: { createdAt: { gte: date, lt: nextDate } } }),
        this.prisma.user.count({ where: { lastActiveAt: { gte: date, lt: nextDate } } }),
      ]);

      dates.push({ date: date.toISOString().slice(0, 10), newUsers, activeUsers });
    }

    return dates;
  }

  async getRevenueData(days = 30) {
    const data: { date: string; revenue: number; transactionCount: number }[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);

      const result = await this.prisma.payment.aggregate({
        where: { status: 'COMPLETED', createdAt: { gte: date, lt: nextDate } },
        _sum: { amount: true },
        _count: { id: true },
      });

      data.push({
        date: date.toISOString().slice(0, 10),
        revenue: Number(result._sum.amount ?? 0),
        transactionCount: result._count.id,
      });
    }

    return data;
  }

  async track(event: string, userId?: string, properties?: Record<string, unknown>): Promise<void> {
    await this.prisma.analyticsEvent.create({
      data: { event, userId, properties: properties as any },
    });
  }
}
