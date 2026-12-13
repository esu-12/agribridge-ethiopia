import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@ApiBearerAuth('JWT-auth')
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
  ) {}

  @Roles(UserRole.NATIONAL_ADMIN)
  @Get('overview')
  @ApiOperation({
    summary: 'Get national platform overview',
    description:
      'Returns aggregated statistics and key performance indicators for the AgriBridge platform. Restricted to national administrators.',
  })
  @ApiResponse({
    status: 200,
    description: 'Platform overview retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only national administrators can access this resource.',
  })
  getPlatformOverview() {
    return this.analyticsService.getPlatformOverview();
  }

  @Roles(UserRole.NATIONAL_ADMIN)
  @Get('orders')
  @ApiOperation({
    summary: 'Get marketplace order statistics',
    description:
      'Returns aggregated statistics about marketplace orders. Restricted to national administrators.',
  })
  @ApiResponse({
    status: 200,
    description: 'Order statistics retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only national administrators can access this resource.',
  })
  getOrderStatistics() {
    return this.analyticsService.getOrderStatistics();
  }

  @Roles(UserRole.NATIONAL_ADMIN)
  @Get('crop-reports')
  @ApiOperation({
    summary: 'Get crop report statistics',
    description:
      'Returns aggregated statistics about crop reports submitted through the platform. Restricted to national administrators.',
  })
  @ApiResponse({
    status: 200,
    description: 'Crop report statistics retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only national administrators can access this resource.',
  })
  getCropReportStatistics() {
    return this.analyticsService.getCropReportStatistics();
  }

  @Roles(UserRole.NATIONAL_ADMIN)
  @Get('cooperative-memberships')
  @ApiOperation({
    summary: 'Get cooperative membership statistics',
    description:
      'Returns aggregated statistics about cooperative memberships across the platform. Restricted to national administrators.',
  })
  @ApiResponse({
    status: 200,
    description: 'Cooperative membership statistics retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only national administrators can access this resource.',
  })
  getCooperativeMembershipStatistics() {
    return this.analyticsService.getCooperativeMembershipStatistics();
  }
}
