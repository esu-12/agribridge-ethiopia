
import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  Req,
} from '@nestjs/common';

import { Request } from 'express';

import { WeatherService } from './weather.service';

import { ForecastQueryDto } from './dto/forecast-query.dto/forecast-query.dto';

import { PublishWeatherAdvisoryDto } from './dto/publish-weather-advisory.dto/publish-weather-advisory.dto';

import { Public } from '../auth/decorators/public.decorator';

import { Roles } from '../auth/decorators/roles.decorator';

import { UserRole } from '../users/entities/user.entity';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    roles: UserRole[];
  };
}

@Controller('weather')
export class WeatherController {
  constructor(
    private readonly weatherService: WeatherService,
  ) {}

  @Public()
  @Get('forecast')
  getForecast(
    @Query() query: ForecastQueryDto,
  ) {
    return this.weatherService.getForecast(query);
  }

  @Public()
  @Get('advisories')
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
