import { PartialType } from '@nestjs/swagger';

import { CreateTransportProviderDto } from './create-transport-provider.dto';

export class UpdateTransportProviderDto extends PartialType(
  CreateTransportProviderDto,
) {}
