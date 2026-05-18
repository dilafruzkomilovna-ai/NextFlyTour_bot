import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class StripeProvider {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(StripeProvider.name);
  private readonly webhookSecret: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.stripe = new Stripe(config.get<string>('STRIPE_SECRET_KEY', ''), {
      apiVersion: '2025-02-24.acacia',
    });
    this.webhookSecret = config.get<string>('STRIPE_WEBHOOK_SECRET', '');
  }

  async createCheckoutSession(params: {
    paymentId: string;
    userId: string;
    amount: number;
    currency: string;
    description: string;
    successUrl: string;
    cancelUrl: string;
  }) {
    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: params.currency.toLowerCase(),
            product_data: { name: params.description },
            unit_amount: Math.round(params.amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: { paymentId: params.paymentId, userId: params.userId },
    });

    await this.prisma.payment.update({
      where: { id: params.paymentId },
      data: { externalId: session.id, status: 'PROCESSING' },
    });

    return { sessionId: session.id, url: session.url! };
  }

  async handleWebhook(payload: Buffer, signature: string) {
    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
    } catch (err) {
      this.logger.error('Stripe webhook signature verification failed');
      throw new Error('Invalid signature');
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const paymentId = session.metadata?.['paymentId'];
        if (paymentId) {
          await this.prisma.payment.update({
            where: { id: paymentId },
            data: { status: 'COMPLETED' },
          });
          this.logger.log(`Stripe payment completed: ${paymentId}`);
        }
        break;
      }
      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        const paymentId = session.metadata?.['paymentId'];
        if (paymentId) {
          await this.prisma.payment.update({
            where: { id: paymentId },
            data: { status: 'CANCELLED', failureReason: 'Session expired' },
          });
        }
        break;
      }
    }

    return { received: true };
  }
}
