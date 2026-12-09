
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AgriculturalInput } from './entities/agricultural-input.entity';
import { AgriculturalInputsController } from './agricultural-inputs.controller';
import { AgriculturalInputsService } from './agricultural-inputs.service';

@Module({
  imports: [TypeOrmModule.forFeature([AgriculturalInput])],
  controllers: [AgriculturalInputsController],
  providers: [AgriculturalInputsService],
  exports: [AgriculturalInputsService],
})
export class AgriculturalInputsModule {}
