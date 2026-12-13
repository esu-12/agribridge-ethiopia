import { Type } from 'class-transformer';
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
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

import {
  CropReportSeverity,
  CropReportType,
} from '../entities/crop-report.entity';

export class CreateCropReportDto {
  @ApiProperty({
    description: 'Name of the affected crop.',
    example: 'Teff',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  cropName: string;

  @ApiProperty({
    description: 'Category of the reported crop issue.',
    enum: CropReportType,
  })
  @IsEnum(CropReportType)
  type: CropReportType;

  @ApiProperty({
    description: 'Suspected disease, pest, or other agricultural issue.',
    example: 'Rust disease',
    maxLength: 150,
  })
  @IsString()
  @MaxLength(150)
  suspectedIssue: string;

  @ApiProperty({
    description: 'Detailed symptoms observed on the crop.',
    example: 'Yellow-orange spots are appearing on the leaves.',
    minLength: 10,
    maxLength: 3000,
  })
  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  symptoms: string;

  @ApiPropertyOptional({
    description: 'Severity of the reported crop issue.',
    enum: CropReportSeverity,
  })
  @IsOptional()
  @IsEnum(CropReportSeverity)
  severity?: CropReportSeverity;

  @ApiProperty({
    description: 'Region where the affected crop is located.',
    example: 'Oromia',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  region: string;

  @ApiPropertyOptional({
    description: 'Zone where the affected crop is located.',
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @ApiPropertyOptional({
    description: 'Woreda where the affected crop is located.',
    example: 'Bishoftu',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  woreda?: string;

  @ApiPropertyOptional({
    description: 'Latitude of the affected farm location.',
    example: 8.75,
    minimum: -90,
    maximum: 90,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Longitude of the affected farm location.',
    example: 38.98,
    minimum: -180,
    maximum: 180,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
}