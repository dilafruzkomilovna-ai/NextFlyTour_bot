import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from './notifications.service';
import axios from 'axios';

@Processor('notifications')
export class NotificationsQueue {
  private readonly logger = new Logger(NotificationsQueue.name);
  private readonly botToken: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly config: ConfigService,
  ) {
    this.botToken = config.get<string>('app.telegramBotToken', '');
  }

  @Process('send')
  async handleSend(job: Job<{ notificationId: string }>) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: job.data.notificationId },
      include: { user: { select: { telegramId: true } } },
    });

    if (!notification) {
      this.logger.warn(`Notification ${job.data.notificationId} not found`);
      return;
    }

    if (notification.status === 'SENT' || notification.status === 'CANCELLED') return;

    try {
      if (notification.channel === 'TELEGRAM' && notification.user?.telegramId) {
        await this.sendTelegramMessage(notification.user.telegramId, notification.body);
      }

      await this.notificationsService.markSent(notification.id);
      this.logger.debug(`Notification ${notification.id} sent`);
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      this.logger.error(`Failed to send notification ${notification.id}: ${error}`);
      await this.notificationsService.markFailed(notification.id, error);
      throw err; // Rethrow to trigger Bull retry
    }
  }

  private async sendTelegramMessage(telegramId: string, text: string): Promise<void> {
    await axios.post(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
      chat_id: telegramId,
      text,
      parse_mode: 'HTML',
    });
  }
}
