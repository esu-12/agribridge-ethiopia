import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Product } from './entities/product.entity';
import { MarketplaceController } from './marketplace.controller';
import { MarketplaceService } from './marketplace.service';

import { Order } from './orders/entities/order.entity';
import { OrdersController } from './orders/orders.controller';
import { OrdersService } from './orders/orders.service';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Order])],
  controllers: [
    MarketplaceController,
    OrdersController,
  ],
  providers: [
    MarketplaceService,
    OrdersService,
  ],
  exports: [
    MarketplaceService,
    OrdersService,
  ],
})
export class MarketplaceModule {}
