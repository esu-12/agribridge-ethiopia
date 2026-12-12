
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';

import { CropRecommendationsService } from './crop-recommendations.service';
import { CropRecommendationQueryDto } from './dto/crop-recommendation-query.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('crop-recommendations')
export class CropRecommendationsController {
  constructor(
    private readonly cropRecommendationsService: CropRecommendationsService,
  ) {}

  @Public()
  @Get('crops')
  findAllCrops() {
    return this.cropRecommendationsService.findAllCrops();
  }

  @Public()
  @Get('crops/:id')
  findCropById(@Param('id') id: string) {
    return this.cropRecommendationsService.findCropById(id);
  }

  @Roles(UserRole.FARMER)
  @Post('analyze')
  analyzeConditions(
    @Body() conditions: CropRecommendationQueryDto,
  ) {
    return this.cropRecommendationsService.analyzeConditions(
      conditions,
    );
  }
}
