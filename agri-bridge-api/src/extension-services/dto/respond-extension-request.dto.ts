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

import { ExtensionRequestStatus } from '../entities/extension-request.entity';

export class RespondExtensionRequestDto {
  @ApiProperty({
    description: 'Updated status of the extension request.',
    enum: ExtensionRequestStatus,
  })
  @IsEnum(ExtensionRequestStatus)
  status: ExtensionRequestStatus;

  @ApiPropertyOptional({
    description: 'Expert response or agricultural guidance for the farmer.',
    example: 'Prepare the field before planting and apply fertilizer according to local soil recommendations.',
    minLength: 10,
    maxLength: 5000,
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  expertResponse?: string;
}
