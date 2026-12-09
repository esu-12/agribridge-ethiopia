import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

import {
  CropReportSeverity,
  CropReportType,
} from '../entities/crop-report.entity';

export class CreateCropReportDto {
  @IsString()
  @MaxLength(100)
  cropName: string;

  @IsEnum(CropReportType)
  type: CropReportType;

  @IsString()
  @MaxLength(150)
  suspectedIssue: string;

  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  symptoms: string;

  @IsOptional()
  @IsEnum(CropReportSeverity)
  severity?: CropReportSeverity;

  @IsString()
  @MaxLength(100)
  region: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  woreda?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
}
