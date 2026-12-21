import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ProfessionalApplicationStatus } from '../entities/professional-application.entity';

export class ReviewProfessionalApplicationDto {
  @ApiProperty({
    enum: [
      ProfessionalApplicationStatus.APPROVED,
      ProfessionalApplicationStatus.REJECTED,
    ],
  })
  @IsEnum({
    APPROVED: ProfessionalApplicationStatus.APPROVED,
    REJECTED: ProfessionalApplicationStatus.REJECTED,
  })
  status:
    | ProfessionalApplicationStatus.APPROVED
    | ProfessionalApplicationStatus.REJECTED;

  @ApiPropertyOptional({ maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  reviewNotes?: string;
}
