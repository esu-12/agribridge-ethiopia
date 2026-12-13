
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateMarketPriceDto {
  @ApiProperty({
    description: 'Name of the agricultural commodity.',
    example: 'Teff',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  commodity: string;

  @ApiProperty({
    description: 'Name of the market where the price was recorded.',
    example: 'Bishoftu Central Market',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  marketName: string;

  @ApiProperty({
    description: 'Region where the market is located.',
    example: 'Oromia',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  region: string;

  @ApiPropertyOptional({
    description: 'Zone where the market is located.',
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @ApiProperty({
    description: 'Recorded commodity price.',
    example: 8500,
    minimum: 0.01,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  price: number;

  @ApiPropertyOptional({
    description: 'Three-character currency code.',
    example: 'ETB',
    maxLength: 3,
  })
  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @ApiProperty({
    description: 'Unit used to measure the commodity.',
    example: 'quintal',
    maxLength: 30,
  })
  @IsString()
  @MaxLength(30)
  unit: string;

  @ApiProperty({
    description: 'Date and time when the market price was recorded, in ISO 8601 format.',
    example: '2026-12-12T09:00:00.000Z',
    format: 'date-time',
  })
  @IsDateString()
  recordedAt: string;
}
