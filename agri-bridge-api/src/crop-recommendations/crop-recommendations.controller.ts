
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { CropRecommendationsService } from './crop-recommendations.service';
import { CropRecommendationQueryDto } from './dto/crop-recommendation-query.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Crop Recommendations')
@Controller('crop-recommendations')
export class CropRecommendationsController {
  constructor(
    private readonly cropRecommendationsService: CropRecommendationsService,
  ) {}

  @Public()
  @Get('crops')
  @ApiOperation({
    summary: 'Get all supported crops',
    description:
      'Returns the list of crops supported by the agricultural recommendation engine. Publicly accessible.',
  })
  @ApiResponse({
    status: 200,
    description: 'Supported crops retrieved successfully.',
  })
  findAllCrops() {
    return this.cropRecommendationsService.findAllCrops();
  }

  @Public()
  @Get('crops/:id')
  @ApiOperation({
    summary: 'Get crop details',
    description:
      'Retrieves details about a supported crop using its identifier. Publicly accessible.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identifier of the supported crop.',
    example: 'maize',
  })
  @ApiResponse({
    status: 200,
    description: 'Crop details retrieved successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Crop not found.',
  })
  findCropById(@Param('id') id: string) {
    return this.cropRecommendationsService.findCropById(id);
  }

  @Roles(UserRole.FARMER)
  @Post('analyze')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Analyze farming conditions and recommend crops',
    description:
      'Analyzes regional and environmental conditions, including altitude, rainfall, temperature, and soil characteristics, to recommend suitable crops. Restricted to farmers.',
  })
  @ApiResponse({
    status: 201,
    description: 'Crop recommendations generated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid farming conditions or request data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only farmers can request crop recommendations.',
  })
  analyzeConditions(
    @Body() conditions: CropRecommendationQueryDto,
  ) {
    return this.cropRecommendationsService.analyzeConditions(
      conditions,
    );
  }
}
