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
  MinLength,
} from 'class-validator';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CropRecommendationQueryDto {
  @ApiProperty({
    description: 'Region where the farm is located.',
    example: 'Oromia',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  region: string;

  @ApiPropertyOptional({
    description: 'Zone where the farm is located.',
    example: 'East Shewa',
    minLength: 2,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  zone?: string;

  @ApiProperty({
    description: 'Farm altitude above sea level in meters.',
    example: 1800,
    minimum: 0,
    maximum: 5000,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5000)
  altitudeMeters: number;

  @ApiProperty({
    description: 'Expected rainfall in millimeters.',
    example: 850,
    minimum: 0,
    maximum: 3000,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(3000)
  expectedRainfallMm: number;

  @ApiProperty({
    description: 'Average temperature in degrees Celsius.',
    example: 22,
    minimum: -5,
    maximum: 50,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(-5)
  @Max(50)
  averageTemperatureC: number;

  @ApiProperty({
    description: 'Soil pH value.',
    example: 6.5,
    minimum: 3,
    maximum: 10,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(3)
  @Max(10)
  soilPh: number;

  @ApiProperty({
    description: 'Soil texture classification.',
    enum: [
      'clay',
      'loam',
      'silt',
      'sandy',
      'sandy-loam',
      'clay-loam',
    ],
    example: 'loam',
  })
  @IsIn([
    'clay',
    'loam',
    'silt',
    'sandy',
    'sandy-loam',
    'clay-loam',
  ])
  soilType: string;

  @ApiPropertyOptional({
    description: 'Whether irrigation facilities are available.',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  irrigationAvailable?: boolean;
}
