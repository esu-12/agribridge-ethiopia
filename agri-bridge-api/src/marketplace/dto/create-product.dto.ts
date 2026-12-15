import {
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ description: 'Name of the agricultural product.', example: 'Red Teff', maxLength: 150 })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  name: string;

  @ApiProperty({ description: 'Detailed product description.', example: 'Clean, high-quality red teff harvested this season.', maxLength: 2000 })
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description: string;

  @ApiProperty({ description: 'Product category.', example: 'Grains', maxLength: 100 })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  category: string;

  @ApiProperty({ description: 'Available quantity.', example: 100, minimum: 0.01 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  quantity: number;

  @ApiProperty({
    description: 'Unit used to measure the product.',
    example: 'kg',
    maxLength: 30,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  unit: string;

  @ApiProperty({ description: 'Price per unit in ETB.', example: 85.5, minimum: 0.01 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  pricePerUnit: number;

  @ApiPropertyOptional({ description: 'Region where the product is available.', example: 'Oromia', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @ApiPropertyOptional({ description: 'Zone where the product is available.', example: 'East Shewa', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;
}
