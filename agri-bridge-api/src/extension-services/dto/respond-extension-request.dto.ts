import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ExtensionRequestStatus } from '../entities/extension-request.entity';

export class RespondExtensionRequestDto {
  @IsEnum(ExtensionRequestStatus)
  status: ExtensionRequestStatus;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  expertResponse?: string;
}
