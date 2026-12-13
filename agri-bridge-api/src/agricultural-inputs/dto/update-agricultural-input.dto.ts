
import { PartialType } from '@nestjs/swagger';

import { CreateAgriculturalInputDto } from './create-agricultural-input.dto';

export class UpdateAgriculturalInputDto extends PartialType(
  CreateAgriculturalInputDto,
) {}
