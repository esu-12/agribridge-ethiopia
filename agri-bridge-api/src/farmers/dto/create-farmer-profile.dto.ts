
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateFarmerProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  farmName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  woreda?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  kebele?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  farmSizeHectares?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  crops?: string[];
}
