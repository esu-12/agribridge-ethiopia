
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule as AppConfigModule } from './config/config.module';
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
        FRONTEND_URL: Joi.string().uri().default('http://localhost:3000'),
      }),
    }),
    AppConfigModule,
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
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
