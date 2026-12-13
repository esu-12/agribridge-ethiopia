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

import { AgriculturalInputCategory } from '../entities/agricultural-input.entity';

export class CreateAgriculturalInputDto {
  @ApiProperty({
    description: 'Category of the agricultural input.',
    enum: AgriculturalInputCategory,
  })
  @IsEnum(AgriculturalInputCategory)
  category: AgriculturalInputCategory;

  @ApiProperty({
    description: 'Name of the agricultural input being listed.',
    example: 'NPK Fertilizer',
    minLength: 3,
    maxLength: 180,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  name: string;

  @ApiPropertyOptional({
    description: 'Additional information about the agricultural input.',
    example: 'NPK fertilizer suitable for cereal crop production.',
    maxLength: 5000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiProperty({
    description: 'Available quantity of the agricultural input.',
    example: 100,
    minimum: 0.01,
    maximum: 100000000,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000000)
  quantity: number;

  @ApiProperty({
    description: 'Unit used to measure the available quantity.',
    example: 'kg',
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  unit: string;

  @ApiProperty({
    description: 'Price per unit of the agricultural input.',
    example: 2500,
    minimum: 0,
    maximum: 100000000,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100000000)
  pricePerUnit: number;

  @ApiProperty({
    description: 'Region where the agricultural input is available.',
    example: 'Oromia',
    minLength: 3,
    maxLength: 100,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  region: string;

  @ApiPropertyOptional({
    description: 'Zone where the agricultural input is available.',
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;
}