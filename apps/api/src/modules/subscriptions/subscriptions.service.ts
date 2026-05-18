import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionStatus } from '@prisma/client';

@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getPlans() {
    return this.prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async getPlanById(id: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException(`Plan ${id} not found`);
    return plan;
  }

  async getUserSubscription(userId: string) {
    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
      include: { plan: true },
    });
    return sub;
  }

  async activate(userId: string, planId: string, periodMonths = 1) {
    const plan = await this.getPlanById(planId);

    const start = new Date();
    const end = new Date(start);
    end.setMonth(end.getMonth() + periodMonths);

    const subscription = await this.prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        planId: plan.id,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: start,
        currentPeriodEnd: end,
      },
      update: {
        planId: plan.id,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: start,
        currentPeriodEnd: end,
        cancelAtPeriodEnd: false,
        cancelledAt: null,
      },
      include: { plan: true },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { isPremium: planId !== 'FREE' },
    });

    this.logger.log(`User ${userId} subscribed to ${planId}`);
    return subscription;
  }

  async cancel(userId: string) {
    const sub = await this.prisma.subscription.findUnique({ where: { userId } });
    if (!sub) throw new NotFoundException('No active subscription');

    return this.prisma.subscription.update({
      where: { userId },
      data: { cancelAtPeriodEnd: true, cancelledAt: new Date() },
    });
  }

  async expire(userId: string) {
    return this.prisma.subscription.update({
      where: { userId },
      data: { status: SubscriptionStatus.EXPIRED },
    });
  }

  async checkAndExpireSubscriptions() {
    const now = new Date();
    const expired = await this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: { lt: now },
      },
      select: { id: true, userId: true },
    });

    for (const sub of expired) {
      await this.prisma.$transaction([
        this.prisma.subscription.update({
          where: { id: sub.id },
          data: { status: SubscriptionStatus.EXPIRED },
        }),
        this.prisma.user.update({
          where: { id: sub.userId },
          data: { isPremium: false },
        }),
      ]);
    }

    if (expired.length > 0) {
      this.logger.log(`Expired ${expired.length} subscriptions`);
    }
  }
}
