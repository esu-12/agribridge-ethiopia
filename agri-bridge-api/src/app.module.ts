import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { FarmersModule } from './farmers/farmers.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { MarketPricesModule } from './market-prices/market-prices.module';
import { CropReportsModule } from './crop-reports/crop-reports.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [ConfigModule, DatabaseModule, AuthModule, UsersModule, FarmersModule, MarketplaceModule, MarketPricesModule, CropReportsModule, NotificationsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
