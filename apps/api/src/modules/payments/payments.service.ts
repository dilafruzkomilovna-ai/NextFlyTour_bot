import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { StripeProvider } from './providers/stripe.provider';
import { PaymentProvider, PaymentType, Currency } from '@prisma/client';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly subscriptions: SubscriptionsService,
    private readonly stripe: StripeProvider,
  ) {}

  async createPayment(params: {
    userId: string;
    provider: PaymentProvider;
    type: PaymentType;
    amount: number;
    currency: Currency;
    planId?: string;
    description?: string;
    successUrl?: string;
    cancelUrl?: string;
  }) {
    const payment = await this.prisma.payment.create({
      data: {
        userId: params.userId,
        provider: params.provider,
        type: params.type,
        amount: params.amount,
        currency: params.currency,
        description: params.description,
        status: 'PENDING',
        metadata: { planId: params.planId },
      },
    });

    if (params.provider === PaymentProvider.STRIPE) {
      const session = await this.stripe.createCheckoutSession({
        paymentId: payment.id,
        userId: params.userId,
        amount: params.amount,
        currency: params.currency,
        description: params.description ?? 'NextFly subscription',
        successUrl: params.successUrl ?? `${process.env['APP_URL']}/success`,
        cancelUrl: params.cancelUrl ?? `${process.env['APP_URL']}/cancel`,
      });
      return { payment, checkoutUrl: session.url };
    }

    return { payment };
  }

  async getPayment(id: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async getUserPayments(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async onPaymentCompleted(paymentId: string) {
    const payment = await this.getPayment(paymentId);
    const planId = (payment.metadata as { planId?: string } | null)?.planId;

    if (payment.type === PaymentType.SUBSCRIPTION && planId) {
      await this.subscriptions.activate(payment.userId, planId);
      this.logger.log(`Subscription activated: user=${payment.userId} plan=${planId}`);
    }
  }

  async getRevenue(days = 30) {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const result = await this.prisma.payment.groupBy({
      by: ['currency'],
      _sum: { amount: true },
      _count: { id: true },
      where: { status: 'COMPLETED', createdAt: { gte: since } },
    });
    return result;
  }
}
