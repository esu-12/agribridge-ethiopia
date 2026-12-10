import {
  IsEnum,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

import { DeliveryRequestStatus } from '../entities/delivery-request.entity';

export class UpdateDeliveryRequestStatusDto {
  @IsEnum(DeliveryRequestStatus)
  status: DeliveryRequestStatus;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000000)
  agreedPrice?: number;
}
