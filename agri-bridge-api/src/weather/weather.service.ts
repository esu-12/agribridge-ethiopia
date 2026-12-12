
import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

import {
  AnnouncementPriority,
  AnnouncementType,
} from '../community/entities/community-announcement.entity/community-announcement.entity';

import { CommunityService } from '../community/community.service';

import { ForecastQueryDto } from './dto/forecast-query.dto/forecast-query.dto';

import { PublishWeatherAdvisoryDto } from './dto/publish-weather-advisory.dto/publish-weather-advisory.dto';

export interface WeatherForecast {
  latitude: number;
  longitude: number;
  timezone: string;
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    precipitation?: number;
    wind_speed_10m?: number;
    weather_code?: number;
  };
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_sum?: number[];
    precipitation_probability_max?: number[];
    wind_speed_10m_max?: number[];
  };
}

export interface WeatherRisk {
  title: string;
  message: string;
  priority: AnnouncementPriority;
}

@Injectable()
export class WeatherService {
  private readonly apiUrl =
    'https://api.open-meteo.com/v1/forecast';

  constructor(
    private readonly communityService: CommunityService,
  ) {}

  private async fetchForecast(
    query: ForecastQueryDto,
  ): Promise<WeatherForecast> {
    const params = new URLSearchParams({
      latitude: String(query.latitude),
      longitude: String(query.longitude),
      timezone: query.timezone || 'auto',
      forecast_days: '7',
      current: [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'precipitation',
        'wind_speed_10m',
        'weather_code',
      ].join(','),
      daily: [
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_sum',
        'precipitation_probability_max',
        'wind_speed_10m_max',
      ].join(','),
    });

    try {
      const response = await fetch(
        `${this.apiUrl}?${params.toString()}`,
      );

      if (!response.ok) {
        throw new ServiceUnavailableException(
          'Weather provider is currently unavailable',
        );
      }

      return await response.json() as WeatherForecast;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      throw new ServiceUnavailableException(
        'Unable to retrieve weather information',
      );
    }
  }

  async getForecast(query: ForecastQueryDto) {
    return this.fetchForecast(query);
  }

  async getAdvisories(query: ForecastQueryDto) {
    const forecast = await this.fetchForecast(query);

    return {
      location: {
        latitude: forecast.latitude,
        longitude: forecast.longitude,
        timezone: forecast.timezone,
      },
      advisories: this.analyzeForecast(forecast),
    };
  }

  private analyzeForecast(
    forecast: WeatherForecast,
  ): WeatherRisk[] {
    const daily = forecast.daily;

    if (!daily) {
      return [];
    }

    const advisories: WeatherRisk[] = [];

    const rainfall = daily.precipitation_sum || [];
    const probabilities =
      daily.precipitation_probability_max || [];
    const temperatures = daily.temperature_2m_max || [];
    const winds = daily.wind_speed_10m_max || [];

    const maxRainfall = Math.max(0, ...rainfall);
    const maxRainProbability = Math.max(
      0,
      ...probabilities,
    );
    const totalRainfall = rainfall.reduce(
      (sum, value) => sum + value,
      0,
    );
    const maxTemperature = Math.max(
      0,
      ...temperatures,
    );
    const maxWind = Math.max(0, ...winds);

    if (maxRainfall >= 50) {
      advisories.push({
        title: 'Heavy Rainfall Warning',
        message:
          `The forecast indicates heavy rainfall of up to ${maxRainfall} mm. Farmers should check drainage, protect stored crops, and monitor fields for waterlogging.`,
        priority:
          maxRainfall >= 80
            ? AnnouncementPriority.CRITICAL
            : AnnouncementPriority.HIGH,
      });
    } else if (
      maxRainfall >= 25 &&
      maxRainProbability >= 80
    ) {
      advisories.push({
        title: 'Potential Heavy Rainfall',
        message:
          'The forecast indicates a high probability of substantial rainfall. Farmers should prepare drainage and protect vulnerable crops.',
        priority: AnnouncementPriority.HIGH,
      });
    }

    if (
      totalRainfall < 10 &&
      maxTemperature >= 35
    ) {
      advisories.push({
        title: 'Hot and Low-Rainfall Outlook',
        message:
          'The forecast indicates hot temperatures and limited rainfall. Farmers should monitor soil moisture, plan irrigation where available, and watch crops for water stress.',
        priority: AnnouncementPriority.HIGH,
      });
    }

    if (maxWind >= 60) {
      advisories.push({
        title: 'High Wind Warning',
        message:
          'Strong winds are forecast. Farmers should secure lightweight structures, protect vulnerable crops, and take precautions when working outdoors.',
        priority: AnnouncementPriority.HIGH,
      });
    }

    return advisories;
  }

  async publishAdvisories(
    userId: string,
    dto: PublishWeatherAdvisoryDto,
  ) {
    const forecast = await this.fetchForecast(dto);

    const advisories = this.analyzeForecast(forecast);

    if (advisories.length === 0) {
      return {
        published: false,
        message:
          'No weather advisory thresholds were reached for this forecast.',
      };
    }

    const priority = advisories.some(
      (item) =>
        item.priority === AnnouncementPriority.CRITICAL,
    )
      ? AnnouncementPriority.CRITICAL
      : AnnouncementPriority.HIGH;

    const announcement = await this.communityService.create(
      userId,
      {
        title: advisories.length === 1
          ? advisories[0].title
          : 'Weather Risk Advisory',
        content: advisories
          .map(
            (item) =>
              `${item.title}\n${item.message}`,
          )
          .join('\n\n'),
        type: AnnouncementType.WEATHER_ADVISORY,
        priority,
        region: dto.region,
        zone: dto.zone,
        expiresAt: new Date(
          Date.now() + 3 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      },
    );

    const published =
      await this.communityService.publish(
        userId,
        announcement.id,
      );

    return {
      published: true,
      announcement: published,
      advisories,
    };
  }
}
