
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CropRecommendationQueryDto {
  @IsString()
  @MaxLength(100)
  region: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5000)
  altitudeMeters: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(3000)
  expectedRainfallMm: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-5)
  @Max(50)
  averageTemperatureC: number;

  @Type(() => Number)
  @IsNumber()
  @Min(3)
  @Max(10)
  soilPh: number;

  @IsIn([
    'clay',
    'loam',
    'silt',
    'sandy',
    'sandy-loam',
    'clay-loam',
  ])
  soilType: string;

  @IsOptional()
  @IsBoolean()
  irrigationAvailable?: boolean;
}
