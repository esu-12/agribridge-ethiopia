
import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';

import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { WeatherService } from './weather.service';
import { ForecastQueryDto } from './dto/forecast-query.dto/forecast-query.dto';
import { PublishWeatherAdvisoryDto } from './dto/publish-weather-advisory.dto/publish-weather-advisory.dto';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

@ApiTags('Weather')
@Controller('weather')
export class WeatherController {
  constructor(
    private readonly weatherService: WeatherService,
  ) {}

  @Public()
  @Get('forecast')
  @ApiOperation({
    summary: 'Get weather forecast',
    description:
      'Retrieves weather forecast information using geographic coordinates and an optional timezone. Publicly accessible.',
  })
  @ApiQuery({
    name: 'latitude',
    required: true,
    type: Number,
    example: 9.03,
    description: 'Latitude coordinate between -90 and 90.',
  })
  @ApiQuery({
    name: 'longitude',
    required: true,
    type: Number,
    example: 38.74,
    description: 'Longitude coordinate between -180 and 180.',
  })
  @ApiQuery({
    name: 'timezone',
    required: false,
    type: String,
    example: 'Africa/Addis_Ababa',
    description: 'Optional timezone identifier.',
  })
  @ApiResponse({
    status: 200,
    description: 'Weather forecast retrieved successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid geographic coordinates or query parameters.',
  })
  getForecast(
    @Query() query: ForecastQueryDto,
  ) {
    return this.weatherService.getForecast(query);
  }

  @Public()
  @Get('advisories')
  @ApiOperation({
    summary: 'Get weather advisories',
    description:
      'Retrieves weather advisories for the supplied geographic coordinates and optional timezone. Publicly accessible.',
  })
  @ApiQuery({
    name: 'latitude',
    required: true,
    type: Number,
    example: 9.03,
    description: 'Latitude coordinate between -90 and 90.',
  })
  @ApiQuery({
    name: 'longitude',
    required: true,
    type: Number,
    example: 38.74,
    description: 'Longitude coordinate between -180 and 180.',
  })
  @ApiQuery({
    name: 'timezone',
    required: false,
    type: String,
    example: 'Africa/Addis_Ababa',
    description: 'Optional timezone identifier.',
  })
  @ApiResponse({
    status: 200,
    description: 'Weather advisories retrieved successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid geographic coordinates or query parameters.',
  })
  getAdvisories(
    @Query() query: ForecastQueryDto,
  ) {
    return this.weatherService.getAdvisories(query);
  }

  @Roles(
    UserRole.REGIONAL_ADMIN,
    UserRole.NATIONAL_ADMIN,
    UserRole.AGRICULTURAL_EXPERT,
    UserRole.EXTENSION_WORKER,
  )
  @Post('advisories/publish')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Publish a weather advisory',
    description:
      'Publishes a weather advisory for a specified region and geographic coordinates. Restricted to regional administrators, national administrators, agricultural experts, and extension workers.',
  })
  @ApiResponse({
    status: 201,
    description: 'Weather advisory published successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid weather advisory data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have an authorized role.',
  })
  publishAdvisories(
    @Req() req: AuthenticatedRequest,
    @Body() dto: PublishWeatherAdvisoryDto,
  ) {
    return this.weatherService.publishAdvisories(
      req.user.id,
      dto,
    );
  }
}
