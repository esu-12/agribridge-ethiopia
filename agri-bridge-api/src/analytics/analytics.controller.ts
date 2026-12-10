
import { Controller, Get } from '@nestjs/common';

import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
  ) {}

  // National platform overview
  @Roles(UserRole.NATIONAL_ADMIN)
  @Get('overview')
  getPlatformOverview() {
    return this.analyticsService.getPlatformOverview();
  }

  // Marketplace order statistics
  @Roles(UserRole.NATIONAL_ADMIN)
  @Get('orders')
  getOrderStatistics() {
    return this.analyticsService.getOrderStatistics();
  }

  // Crop report statistics
  @Roles(UserRole.NATIONAL_ADMIN)
  @Get('crop-reports')
  getCropReportStatistics() {
    return this.analyticsService.getCropReportStatistics();
  }

  // Cooperative membership statistics
  @Roles(UserRole.NATIONAL_ADMIN)
  @Get('cooperative-memberships')
  getCooperativeMembershipStatistics() {
    return this.analyticsService.getCooperativeMembershipStatistics();
  }
}
