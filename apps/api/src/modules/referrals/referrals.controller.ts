import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReferralsService } from './referrals.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('referrals')
@ApiBearerAuth('JWT')
@Controller({ path: 'referrals', version: '1' })
export class ReferralsController {
  constructor(private readonly referralsService: ReferralsService) {}

  @Get('my')
  @ApiOperation({ summary: 'Get my referral info and link' })
  getMyReferralInfo(@CurrentUser() user: User) {
    return this.referralsService.getUserReferralInfo(user.id);
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get top referrers' })
  getLeaderboard() {
    return this.referralsService.getLeaderboard();
  }
}
