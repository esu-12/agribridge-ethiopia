import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { AgriculturalInputStatus } from '../entities/agricultural-input.entity';

export class UpdateAgriculturalInputStatusDto {
  @ApiProperty({
    description: 'New status of the agricultural input listing.',
    enum: AgriculturalInputStatus,
  })
  @IsEnum(AgriculturalInputStatus)
  status: AgriculturalInputStatus;
}
