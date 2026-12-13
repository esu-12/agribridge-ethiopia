
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFarmerProfileDto {
  @ApiPropertyOptional({
    description: 'Name of the farmer’s primary farm.',
    example: 'Green Valley Farm',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  farmName?: string;

  @ApiPropertyOptional({
    description: 'Administrative region where the farm is located.',
    example: 'Oromia',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @ApiPropertyOptional({
    description: 'Zone where the farm is located.',
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @ApiPropertyOptional({
    description: 'Woreda where the farm is located.',
    example: 'Bora',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  woreda?: string;

  @ApiPropertyOptional({
    description: 'Kebele where the farm is located.',
    example: 'Kebele 02',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  kebele?: string;

  @ApiPropertyOptional({
    description: 'Total farm size in hectares.',
    example: 2.5,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  farmSizeHectares?: number;

  @ApiPropertyOptional({
    description: 'Crops cultivated by the farmer.',
    example: ['Teff', 'Maize', 'Wheat'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  crops?: string[];
}
