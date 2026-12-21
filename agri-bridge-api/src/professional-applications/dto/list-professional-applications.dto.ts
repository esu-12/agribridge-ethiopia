import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ProfessionalApplicationStatus } from '../entities/professional-application.entity';

export class ListProfessionalApplicationsDto {
  @ApiPropertyOptional({ enum: ProfessionalApplicationStatus })
  @IsOptional()
  @IsEnum(ProfessionalApplicationStatus)
  status?: ProfessionalApplicationStatus;
}
