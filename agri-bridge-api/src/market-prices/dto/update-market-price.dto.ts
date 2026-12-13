
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateMarketPriceDto {
  @ApiPropertyOptional({
    description: 'Updated agricultural commodity name.',
    example: 'White Teff',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  commodity?: string;

  @ApiPropertyOptional({
    description: 'Updated market name.',
    example: 'Bishoftu Central Market',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  marketName?: string;

  @ApiPropertyOptional({
    description: 'Updated region.',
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
    description: 'Updated commodity price.',
    example: 9000,
    minimum: 0.01,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  price?: number;

  @ApiPropertyOptional({
    description: 'Updated three-character currency code.',
    example: 'ETB',
    maxLength: 3,
  })
  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @ApiPropertyOptional({
    description: 'Updated measurement unit.',
    example: 'quintal',
    maxLength: 30,
  })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string;

  @ApiPropertyOptional({
    description: 'Updated price recording date and time in ISO 8601 format.',
    example: '2026-12-12T09:00:00.000Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  recordedAt?: string;
}
