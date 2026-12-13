
import {
  IsArray,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateFarmDto {
  @ApiPropertyOptional({
    description: 'Updated farm name.',
    example: 'Green Valley Farm',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({
    description: 'Updated administrative region.',
    example: 'Oromia',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @ApiPropertyOptional({
    description: 'Updated zone.',
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @ApiPropertyOptional({
    description: 'Updated woreda.',
    example: 'Bora',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  woreda?: string;

  @ApiPropertyOptional({
    description: 'Updated kebele.',
    example: 'Kebele 02',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  kebele?: string;

  @ApiPropertyOptional({
    description: 'Updated farm size in hectares. Must be greater than zero.',
    example: 3.5,
    minimum: 0.01,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  sizeHectares?: number;

  @ApiPropertyOptional({
    description: 'Updated geographic latitude.',
    example: 8.9806,
    minimum: -90,
    maximum: 90,
  })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Updated geographic longitude.',
    example: 38.7578,
    minimum: -180,
    maximum: 180,
  })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({
    description: 'Updated list of cultivated crops.',
    example: ['Teff', 'Wheat'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  crops?: string[];
}
