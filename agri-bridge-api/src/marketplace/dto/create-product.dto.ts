
import {
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @MaxLength(150)
  name: string;

  @IsString()
  @MaxLength(2000)
  description: string;

  @IsString()
  @MaxLength(100)
  category: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  quantity: number;

  @IsString()
  @MaxLength(30)
  unit: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  pricePerUnit: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;
}
