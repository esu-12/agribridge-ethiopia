
import { IsEnum } from 'class-validator';

import { AgriculturalInputStatus } from '../entities/agricultural-input.entity';

export class UpdateAgriculturalInputStatusDto {
  @IsEnum(AgriculturalInputStatus)
  status: AgriculturalInputStatus;
}
