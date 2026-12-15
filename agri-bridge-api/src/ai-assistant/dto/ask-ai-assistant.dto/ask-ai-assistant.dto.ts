
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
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
  @ApiProperty({
    description: 'The agricultural question submitted by the farmer.',
    example: 'How can I control maize leaf disease?',
    minLength: 5,
    maxLength: 2000,
  })
  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  question: string;

  @ApiPropertyOptional({
    description: 'Preferred language for the AI assistant response.',
    enum: AssistantLanguage,
    example: AssistantLanguage.AMHARIC,
  })
  @IsOptional()
  @IsEnum(AssistantLanguage)
  language?: AssistantLanguage;

  @ApiPropertyOptional({
    description: 'Name of the crop related to the question.',
    example: 'Maize',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  cropName?: string;

  @ApiPropertyOptional({
    description: 'Region where the farmer is located.',
    example: 'Oromia',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  region?: string;

  @ApiPropertyOptional({
    description: 'Additional information relevant to the question.',
    example: 'The crop is showing yellow spots on its leaves.',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(1000)
  additionalContext?: string;
}
