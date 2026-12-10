
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export enum AssistantLanguage {
  ENGLISH = 'ENGLISH',
  AMHARIC = 'AMHARIC',
  AFAAN_OROMO = 'AFAAN_OROMO',
  TIGRINYA = 'TIGRINYA',
}

export class AskAiAssistantDto {
  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  question: string;

  @IsOptional()
  @IsEnum(AssistantLanguage)
  language?: AssistantLanguage;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  cropName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  additionalContext?: string;
}
