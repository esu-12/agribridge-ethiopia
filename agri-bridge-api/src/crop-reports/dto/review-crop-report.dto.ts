import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { CropReportStatus } from '../entities/crop-report.entity';

export class ReviewCropReportDto {
  @IsOptional()
  @IsEnum(CropReportStatus)
  status?: CropReportStatus;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  expertRecommendation?: string;
}
