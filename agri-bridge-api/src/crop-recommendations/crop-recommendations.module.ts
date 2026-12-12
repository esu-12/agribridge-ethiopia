
import { Module } from '@nestjs/common';
import { CropRecommendationsController } from './crop-recommendations.controller';
import { CropRecommendationsService } from './crop-recommendations.service';

@Module({
  controllers: [CropRecommendationsController],
  providers: [CropRecommendationsService],
  exports: [CropRecommendationsService],
})
export class CropRecommendationsModule {}
