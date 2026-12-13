import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

import { ExtensionRequestCategory } from '../entities/extension-request.entity';

export class CreateExtensionRequestDto {
  @ApiProperty({
    description: 'Category of agricultural extension support requested.',
    enum: ExtensionRequestCategory,
  })
  @IsEnum(ExtensionRequestCategory)
  category: ExtensionRequestCategory;

  @ApiProperty({
    description: 'Short subject describing the support needed.',
    example: 'Advice on improving teff production',
    minLength: 3,
    maxLength: 180,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  subject: string;

  @ApiProperty({
    description: 'Detailed explanation of the agricultural problem or support needed.',
    example: 'I need guidance on soil preparation, fertilizer application, and managing weeds in my teff field.',
    minLength: 10,
    maxLength: 5000,
  })
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description: string;

  @ApiPropertyOptional({
    description: 'Region where the farmer is requesting support.',
    example: 'Oromia',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @ApiPropertyOptional({
    description: 'Zone where the farmer is requesting support.',
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;
}
