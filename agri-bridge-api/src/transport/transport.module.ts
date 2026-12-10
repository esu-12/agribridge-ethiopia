
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';
import { TransportProvider } from './entities/transport-provider.entity';
import { TransportController } from './transport.controller';
import { TransportService } from './transport.service';
import { DeliveryRequest } from './entities/delivery-request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TransportProvider, DeliveryRequest, User])],
  controllers: [TransportController],
  providers: [TransportService],
  exports: [TransportService],
})
export class TransportModule {}
