import {
  ArrayMaxSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateFarmDto {
  @ApiProperty({
    description: 'Name of the farm.',
    example: 'Green Valley Farm',
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    description: 'Administrative region of the farm.',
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

  @ApiProperty({
    description: 'Farm size in hectares. Must be greater than zero.',
    example: 2.5,
    minimum: 0.01,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  sizeHectares: number;

  @ApiPropertyOptional({
    description: 'Geographic latitude of the farm.',
    example: 8.9806,
    minimum: -90,
    maximum: 90,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Geographic longitude of the farm.',
    example: 38.7578,
    minimum: -180,
    maximum: 180,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional({
    description: 'Crops cultivated on this farm.',
    example: ['Teff', 'Maize'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MinLength(1, { each: true })
  crops?: string[];
}
