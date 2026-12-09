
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

import { AgriculturalInputCategory } from '../entities/agricultural-input.entity';

export class CreateAgriculturalInputDto {
  @IsEnum(AgriculturalInputCategory)
  category: AgriculturalInputCategory;

  @IsString()
  @MinLength(3)
  @MaxLength(180)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000000)
  quantity: number;

  @IsString()
  @MinLength(1)
  @MaxLength(50)
  unit: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100000000)
  pricePerUnit: number;

  @IsString()
  @MinLength(3)
  @MaxLength(100)
  region: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;
}
