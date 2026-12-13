import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ApiPropertyOptional,
} from '@nestjs/swagger';

import { CropReportStatus } from '../entities/crop-report.entity';

export class ReviewCropReportDto {
  @ApiPropertyOptional({
    description: 'Updated status of the crop report.',
    enum: CropReportStatus,
  })
  @IsOptional()
  @IsEnum(CropReportStatus)
  status?: CropReportStatus;

  @ApiPropertyOptional({
    description: 'Expert recommendation or guidance for addressing the reported issue.',
    example: 'Consult an agricultural extension officer for confirmation and treatment guidance.',
    minLength: 10,
    maxLength: 3000,
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  expertRecommendation?: string;
}