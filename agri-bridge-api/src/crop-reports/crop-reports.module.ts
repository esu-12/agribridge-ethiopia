import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CropReport } from './entities/crop-report.entity';
import { CropReportsController } from './crop-reports.controller';
import { CropReportsService } from './crop-reports.service';

@Module({
  imports: [TypeOrmModule.forFeature([CropReport])],
  controllers: [CropReportsController],
  providers: [CropReportsService],
  exports: [CropReportsService],
})
export class CropReportsModule {}
