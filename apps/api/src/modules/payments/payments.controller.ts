import {
  Controller, Get, Post, Body, Param, Req, RawBodyRequest,
  HttpCode, HttpStatus, Headers, BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
import { PaymeProvider } from './providers/payme.provider';
import { ClickProvider } from './providers/click.provider';
import { StripeProvider } from './providers/stripe.provider';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { User } from '@prisma/client';

@ApiTags('payments')
@Controller({ path: 'payments', version: '1' })
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly paymeProvider: PaymeProvider,
    private readonly clickProvider: ClickProvider,
    private readonly stripeProvider: StripeProvider,
  ) {}

  @Get('history')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Get payment history' })
  getHistory(@CurrentUser() user: User) {
    return this.paymentsService.getUserPayments(user.id);
  }

  @Post('payme')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Payme merchant API' })
  async payme(
    @Body() body: { method: string; params: Record<string, unknown>; id: number },
    @Headers('authorization') auth: string,
  ) {
    if (!this.paymeProvider.validateAuth(auth)) {
      return { error: { code: -32504, message: { en: 'Insufficient privilege' } }, id: body.id };
    }
    return this.paymeProvider.handleRequest(body);
  }

  @Post('click/prepare')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Click prepare' })
  clickPrepare(@Body() body: Parameters<ClickProvider['prepare']>[0]) {
    return this.clickProvider.prepare(body);
  }

  @Post('click/complete')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Click complete' })
  clickComplete(@Body() body: Parameters<ClickProvider['complete']>[0]) {
    return this.clickProvider.complete(body);
  }

  @Post('stripe/webhook')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stripe webhook' })
  async stripeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') sig: string,
  ) {
    const payload = req.rawBody;
    if (!payload) throw new BadRequestException('No raw body');
    return this.stripeProvider.handleWebhook(payload, sig);
  }
}
