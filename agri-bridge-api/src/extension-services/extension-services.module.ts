import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ExtensionRequest } from './entities/extension-request.entity';
import { ExtensionServicesController } from './extension-services.controller';
import { ExtensionServicesService } from './extension-services.service';

@Module({
  imports: [TypeOrmModule.forFeature([ExtensionRequest])],
  controllers: [ExtensionServicesController],
  providers: [ExtensionServicesService],
  exports: [ExtensionServicesService],
})
export class ExtensionServicesModule {}
