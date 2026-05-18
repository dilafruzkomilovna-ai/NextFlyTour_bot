import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import crypto from 'crypto';

interface PaymeRequest {
  method: string;
  params: Record<string, unknown>;
  id: number;
}

export enum PaymeState {
  CREATED = 1,
  COMPLETED = 2,
  CANCELLED = -1,
  CANCEL_AFTER_COMPLETE = -2,
}

enum PaymeCancelReason {
  RECEIVER_NOT_FOUND = 1,
  DEBIT_ERROR = 2,
  EXECUTION_ERROR = 3,
  TIMEOUT = 4,
  FUND_RETURNED = 5,
  UNKNOWN = 10,
}

@Injectable()
export class PaymeProvider {
  private readonly logger = new Logger(PaymeProvider.name);
  private readonly merchantId: string;
  private readonly secretKey: string;
  private readonly isTestMode: boolean;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.merchantId = config.get<string>('PAYME_MERCHANT_ID', '');
    this.secretKey = config.get<string>('PAYME_SECRET_KEY', '');
    this.isTestMode = config.get<string>('PAYME_TEST_MODE', 'true') === 'true';
  }

  validateAuth(authHeader: string): boolean {
    if (!authHeader?.startsWith('Basic ')) return false;
    const encoded = authHeader.slice(6);
    const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
    const [login, key] = decoded.split(':');
    const expectedKey = this.isTestMode ? `test-${this.secretKey}` : this.secretKey;
    return login === 'Paycom' && key === expectedKey;
  }

  async handleRequest(body: PaymeRequest) {
    switch (body.method) {
      case 'CheckPerformTransaction':
        return this.checkPerformTransaction(body.params, body.id);
      case 'CreateTransaction':
        return this.createTransaction(body.params, body.id);
      case 'PerformTransaction':
        return this.performTransaction(body.params, body.id);
      case 'CancelTransaction':
        return this.cancelTransaction(body.params, body.id);
      case 'CheckTransaction':
        return this.checkTransaction(body.params, body.id);
      case 'GetStatement':
        return this.getStatement(body.params, body.id);
      default:
        return this.error(-32601, 'Method not found', body.id);
    }
  }

  private async checkPerformTransaction(params: Record<string, unknown>, id: number) {
    const orderId = (params['account'] as { order_id?: string })?.order_id;
    if (!orderId) return this.error(-31050, 'Order not found', id);

    const payment = await this.prisma.payment.findUnique({ where: { id: orderId } });
    if (!payment) return this.error(-31050, 'Order not found', id);
    if (payment.status !== 'PENDING') return this.error(-31051, 'Payment already processed', id);
    if (Number(payment.amount) * 100 !== Number(params['amount'])) {
      return this.error(-31001, 'Amount mismatch', id);
    }

    return { result: { allow: true }, id };
  }

  private async createTransaction(params: Record<string, unknown>, id: number) {
    const orderId = (params['account'] as { order_id?: string })?.order_id;
    if (!orderId) return this.error(-31050, 'Order not found', id);

    const payment = await this.prisma.payment.findUnique({ where: { id: orderId } });
    if (!payment) return this.error(-31050, 'Order not found', id);

    if (payment.status === 'PENDING') {
      const now = Date.now();
      await this.prisma.payment.update({
        where: { id: orderId },
        data: {
          externalId: String(params['id']),
          status: 'PROCESSING',
          metadata: { payme_time: String(params['time']), payme_id: String(params['id']) },
        },
      });

      return {
        result: {
          create_time: now,
          transaction: String(params['id']),
          state: PaymeState.CREATED,
        },
        id,
      };
    }

    if (payment.status === 'PROCESSING') {
      return {
        result: {
          create_time: payment.createdAt.getTime(),
          transaction: payment.externalId,
          state: PaymeState.CREATED,
        },
        id,
      };
    }

    return this.error(-31008, 'Transaction cannot be created', id);
  }

  private async performTransaction(params: Record<string, unknown>, id: number) {
    const payment = await this.prisma.payment.findFirst({
      where: { externalId: String(params['id']) },
    });

    if (!payment) return this.error(-31003, 'Transaction not found', id);
    if (payment.status === 'COMPLETED') {
      return {
        result: {
          transaction: payment.externalId,
          perform_time: payment.updatedAt.getTime(),
          state: PaymeState.COMPLETED,
        },
        id,
      };
    }
    if (payment.status !== 'PROCESSING') return this.error(-31008, 'Cannot perform', id);

    const now = Date.now();
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'COMPLETED' },
    });

    this.logger.log(`Payme payment completed: ${payment.id}`);
    return {
      result: { transaction: payment.externalId, perform_time: now, state: PaymeState.COMPLETED },
      id,
    };
  }

  private async cancelTransaction(params: Record<string, unknown>, id: number) {
    const payment = await this.prisma.payment.findFirst({
      where: { externalId: String(params['id']) },
    });

    if (!payment) return this.error(-31003, 'Transaction not found', id);

    const now = Date.now();
    const state = payment.status === 'COMPLETED'
      ? PaymeState.CANCEL_AFTER_COMPLETE
      : PaymeState.CANCELLED;

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'CANCELLED', failureReason: String(params['reason'] ?? 'Cancelled by Payme') },
    });

    return {
      result: { cancel_time: now, transaction: payment.externalId, state },
      id,
    };
  }

  private async checkTransaction(params: Record<string, unknown>, id: number) {
    const payment = await this.prisma.payment.findFirst({
      where: { externalId: String(params['id']) },
    });

    if (!payment) return this.error(-31003, 'Transaction not found', id);

    const stateMap: Record<string, number> = {
      PROCESSING: PaymeState.CREATED,
      COMPLETED: PaymeState.COMPLETED,
      CANCELLED: PaymeState.CANCELLED,
    };

    return {
      result: {
        create_time: payment.createdAt.getTime(),
        perform_time: payment.status === 'COMPLETED' ? payment.updatedAt.getTime() : 0,
        cancel_time: payment.status === 'CANCELLED' ? payment.updatedAt.getTime() : 0,
        transaction: payment.externalId,
        state: stateMap[payment.status] ?? -1,
        reason: null,
      },
      id,
    };
  }

  private async getStatement(params: Record<string, unknown>, id: number) {
    const from = new Date(params['from'] as number);
    const to = new Date(params['to'] as number);

    const payments = await this.prisma.payment.findMany({
      where: { provider: 'PAYME', createdAt: { gte: from, lte: to } },
    });

    const transactions = payments.map((p) => ({
      id: p.externalId,
      time: p.createdAt.getTime(),
      amount: Number(p.amount) * 100,
      account: { order_id: p.id },
      create_time: p.createdAt.getTime(),
      perform_time: p.status === 'COMPLETED' ? p.updatedAt.getTime() : 0,
      cancel_time: p.status === 'CANCELLED' ? p.updatedAt.getTime() : 0,
      transaction: p.externalId,
      state: p.status === 'COMPLETED' ? PaymeState.COMPLETED : PaymeState.CREATED,
      reason: null,
    }));

    return { result: { transactions }, id };
  }

  private error(code: number, message: string, id: number) {
    return { error: { code, message: { ru: message, uz: message, en: message } }, id };
  }
}
