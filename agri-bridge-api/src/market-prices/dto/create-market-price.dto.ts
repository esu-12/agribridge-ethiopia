import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMarketPriceDto {
  @IsString()
  @MaxLength(100)
  commodity: string;

  @IsString()
  @MaxLength(100)
  marketName: string;

  @IsString()
  @MaxLength(100)
  region: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  price: number;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @IsString()
  @MaxLength(30)
  unit: string;

  @IsDateString()
  recordedAt: string;
}
