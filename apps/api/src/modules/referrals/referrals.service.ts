import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ReferralsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async getUserReferralInfo(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { referralCode: true, telegramId: true },
    });

    if (!user) return null;

    const [referrals, totalRewards] = await Promise.all([
      this.prisma.referral.findMany({
        where: { referrerId: userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      this.prisma.referral.aggregate({
        where: { referrerId: userId },
        _sum: { reward: true },
        _count: { id: true },
      }),
    ]);

    const botUrl = `https://t.me/${await this.getBotUsername()}`;
    const referralLink = `${botUrl}?start=ref_${user.referralCode}`;

    return {
      referralCode: user.referralCode,
      referralLink,
      referrals,
      stats: {
        totalReferrals: totalRewards._count.id,
        totalRewards: totalRewards._sum.reward ?? 0,
      },
    };
  }

  async getLeaderboard(limit = 10) {
    return this.prisma.referral.groupBy({
      by: ['referrerId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });
  }

  private async getBotUsername(): Promise<string> {
    return this.config.get<string>('TELEGRAM_BOT_USERNAME', 'nextfly_bot');
  }
}
