import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType, NotificationChannel } from '@prisma/client';

interface SendNotificationParams {
  userId?: string;
  type: NotificationType;
  channel?: NotificationChannel;
  title?: string;
  body: string;
  metadata?: Record<string, unknown>;
  scheduledAt?: Date;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectQueue('notifications') private readonly queue: Queue,
    private readonly prisma: PrismaService,
  ) {}

  async send(params: SendNotificationParams): Promise<void> {
    const notification = await this.prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        channel: params.channel ?? NotificationChannel.TELEGRAM,
        title: params.title,
        body: params.body,
        metadata: params.metadata as any,
        scheduledAt: params.scheduledAt,
      },
    });

    const delay = params.scheduledAt
      ? Math.max(0, params.scheduledAt.getTime() - Date.now())
      : 0;

    await this.queue.add('send', { notificationId: notification.id }, {
      delay,
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });
  }

  async broadcast(params: {
    body: string;
    locale?: string;
    targetRole?: string;
    scheduledAt?: Date;
  }): Promise<number> {
    const where = {
      status: 'ACTIVE' as const,
      ...(params.locale && { locale: params.locale as 'uz' | 'ru' | 'en' }),
      ...(params.targetRole && { role: params.targetRole as 'USER' | 'ADMIN' }),
    };

    const users = await this.prisma.user.findMany({
      where,
      select: { id: true },
    });

    let count = 0;
    for (const user of users) {
      await this.send({
        userId: user.id,
        type: NotificationType.BROADCAST,
        body: params.body,
        scheduledAt: params.scheduledAt,
      });
      count++;
    }

    this.logger.log(`Broadcast queued for ${count} users`);
    return count;
  }

  async getNotifications(userId: string, limit = 20) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async markFailed(notificationId: string, error: string): Promise<void> {
    await this.prisma.notification.update({
      where: { id: notificationId },
      data: { status: 'FAILED', error, retryCount: { increment: 1 } },
    });
  }

  async markSent(notificationId: string): Promise<void> {
    await this.prisma.notification.update({
      where: { id: notificationId },
      data: { status: 'SENT', sentAt: new Date() },
    });
  }
}
