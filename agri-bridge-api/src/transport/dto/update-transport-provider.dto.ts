
import { PartialType } from '@nestjs/mapped-types';

import { CreateTransportProviderDto } from './create-transport-provider.dto';

export class UpdateTransportProviderDto extends PartialType(
  CreateTransportProviderDto,
) {}
