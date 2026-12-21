
import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import {
  APP_FILTER,
  APP_GUARD,
  APP_INTERCEPTOR,
} from '@nestjs/core';
import {
  ThrottlerGuard,
  ThrottlerModule,
} from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { CropReportsModule } from './crop-reports/crop-reports.module';
import { FarmersModule } from './farmers/farmers.module';
import { MarketPricesModule } from './market-prices/market-prices.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { NotificationsModule } from './notifications/notifications.module';
import { UsersModule } from './users/users.module';
import { ExtensionServicesModule } from './extension-services/extension-services.module';
import { AgriculturalInputsModule } from './agricultural-inputs/agricultural-inputs.module';
import { TransportModule } from './transport/transport.module';
import { CooperativesModule } from './cooperatives/cooperatives.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiAssistantModule } from './ai-assistant/ai-assistant.module';
import { CommunityModule } from './community/community.module';
import { WeatherModule } from './weather/weather.module';
import { CropRecommendationsModule } from './crop-recommendations/crop-recommendations.module';
import { UploadsModule } from './uploads/uploads.module';
import { ProfessionalApplicationsModule } from './professional-applications/professional-applications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),

        PORT: Joi.number().default(3000),

        DATABASE_URL: Joi.string().allow('').default(''),

        JWT_ACCESS_SECRET: Joi.string().min(32).required(),
        JWT_REFRESH_SECRET: Joi.string().min(32).required(),

        JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
        JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

        FRONTEND_URL: Joi.string()
          .uri()
          .default('http://localhost:3000'),

        AI_PROVIDER: Joi.string()
          .valid('mock', 'openai', 'gemini')
          .default('mock'),

        OPENAI_API_KEY: Joi.string().when('AI_PROVIDER', {
          is: 'openai',
          // oxlint-disable-next-line unicorn/no-thenable -- Joi uses "then" as a conditional schema keyword.
          then: Joi.string().required().min(1),
          otherwise: Joi.string().allow('').default(''),
        }),

        OPENAI_MODEL: Joi.string().default('gpt-6-luna'),

        OPENAI_TIMEOUT_MS: Joi.number()
          .integer()
          .min(1000)
          .max(60000)
          .default(20000),

        GEMINI_API_KEY: Joi.string().when('AI_PROVIDER', {
          is: 'gemini',
          // oxlint-disable-next-line unicorn/no-thenable -- Joi uses "then" as a conditional schema keyword.
          then: Joi.string().required().min(1),
          otherwise: Joi.string().allow('').default(''),
        }),

        GEMINI_MODEL: Joi.string().default('gemini-3.8-flash'),

        GEMINI_TIMEOUT_MS: Joi.number()
          .integer()
          .min(1000)
          .max(60000)
          .default(20000),
      }),
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),

    DatabaseModule,
    AuthModule,
    UsersModule,
    FarmersModule,
    MarketplaceModule,
    MarketPricesModule,
    CropReportsModule,
    NotificationsModule,
    ExtensionServicesModule,
    AgriculturalInputsModule,
    TransportModule,
    CooperativesModule,
    AnalyticsModule,
    AiAssistantModule,
    CommunityModule,
    WeatherModule,
    CropRecommendationsModule,
    UploadsModule,
    ProfessionalApplicationsModule,
  ],

  controllers: [AppController],

  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes({
      path: '*splat',
      method: RequestMethod.ALL,
    });
  }
}
