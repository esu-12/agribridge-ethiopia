import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ExtensionRequestCategory } from '../entities/extension-request.entity';

export class CreateExtensionRequestDto {
  @IsEnum(ExtensionRequestCategory)
  category: ExtensionRequestCategory;

  @IsString()
  @MinLength(3)
  @MaxLength(180)
  subject: string;

  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;
}
