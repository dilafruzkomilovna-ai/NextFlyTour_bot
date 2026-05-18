import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

class AnalyticsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(365)
  days?: number = 30;
}

@ApiTags('analytics')
@ApiBearerAuth('JWT')
@Roles(UserRole.ADMIN)
@Controller({ path: 'analytics', version: '1' })
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard stats' })
  getDashboard() {
    return this.analyticsService.getDashboardStats();
  }

  @Get('user-growth')
  @ApiOperation({ summary: 'Get user growth data' })
  getUserGrowth(@Query() query: AnalyticsQueryDto) {
    return this.analyticsService.getUserGrowth(query.days);
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Get revenue data' })
  getRevenue(@Query() query: AnalyticsQueryDto) {
    return this.analyticsService.getRevenueData(query.days);
  }
}
