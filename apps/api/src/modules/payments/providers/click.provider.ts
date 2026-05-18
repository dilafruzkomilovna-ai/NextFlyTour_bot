import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import crypto from 'crypto';

interface ClickPrepare {
  click_trans_id: string;
  service_id: string;
  click_paydoc_id: string;
  merchant_trans_id: string;
  amount: string;
  action: string;
  error: string;
  error_note: string;
  sign_time: string;
  sign_string: string;
}

interface ClickComplete {
  click_trans_id: string;
  service_id: string;
  click_paydoc_id: string;
  merchant_trans_id: string;
  merchant_prepare_id: string;
  amount: string;
  action: string;
  error: string;
  error_note: string;
  sign_time: string;
  sign_string: string;
}

@Injectable()
export class ClickProvider {
  private readonly logger = new Logger(ClickProvider.name);
  private readonly merchantId: string;
  private readonly serviceId: string;
  private readonly secretKey: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.merchantId = config.get<string>('CLICK_MERCHANT_ID', '');
    this.serviceId = config.get<string>('CLICK_SERVICE_ID', '');
    this.secretKey = config.get<string>('CLICK_SECRET_KEY', '');
  }

  async prepare(data: ClickPrepare) {
    const expectedSign = this.computeSign(
      data.click_trans_id,
      data.service_id,
      data.merchant_trans_id,
      data.amount,
      data.action,
      data.sign_time,
    );

    if (expectedSign !== data.sign_string) {
      return { error: -1, error_note: 'Sign check failed' };
    }

    const payment = await this.prisma.payment.findUnique({ where: { id: data.merchant_trans_id } });
    if (!payment) return { error: -5, error_note: 'User does not exist' };
    if (payment.status !== 'PENDING') return { error: -4, error_note: 'Already paid' };
    if (Math.abs(Number(payment.amount) - parseFloat(data.amount)) > 0.01) {
      return { error: -2, error_note: 'Incorrect parameter amount' };
    }

    await this.prisma.payment.update({
      where: { id: data.merchant_trans_id },
      data: { externalId: data.click_trans_id, status: 'PROCESSING' },
    });

    return {
      click_trans_id: data.click_trans_id,
      merchant_trans_id: data.merchant_trans_id,
      merchant_prepare_id: payment.id,
      error: 0,
      error_note: 'Success',
    };
  }

  async complete(data: ClickComplete) {
    const expectedSign = this.computeSign(
      data.click_trans_id,
      data.service_id,
      data.merchant_trans_id,
      data.amount,
      data.action,
      data.sign_time,
      data.merchant_prepare_id,
    );

    if (expectedSign !== data.sign_string) {
      return { error: -1, error_note: 'Sign check failed' };
    }

    if (parseInt(data.error) < 0) {
      await this.prisma.payment.update({
        where: { id: data.merchant_trans_id },
        data: { status: 'CANCELLED', failureReason: data.error_note },
      });
      return { error: 0, error_note: 'Cancelled' };
    }

    const payment = await this.prisma.payment.findUnique({ where: { id: data.merchant_trans_id } });
    if (!payment) return { error: -5, error_note: 'Transaction not found' };
    if (payment.status !== 'PROCESSING') return { error: -4, error_note: 'Already processed' };

    await this.prisma.payment.update({
      where: { id: data.merchant_trans_id },
      data: { status: 'COMPLETED' },
    });

    this.logger.log(`Click payment completed: ${data.merchant_trans_id}`);
    return {
      click_trans_id: data.click_trans_id,
      merchant_trans_id: data.merchant_trans_id,
      merchant_confirm_id: data.merchant_prepare_id,
      error: 0,
      error_note: 'Success',
    };
  }

  private computeSign(
    clickTransId: string,
    serviceId: string,
    merchantTransId: string,
    amount: string,
    action: string,
    signTime: string,
    merchantPrepareId?: string,
  ): string {
    const str = `${clickTransId}${serviceId}${this.secretKey}${merchantTransId}${merchantPrepareId ?? ''}${amount}${action}${signTime}`;
    return crypto.createHash('md5').update(str).digest('hex');
  }
}
