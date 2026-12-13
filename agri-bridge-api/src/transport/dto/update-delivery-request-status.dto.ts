import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

import { DeliveryRequestStatus } from '../entities/delivery-request.entity';

export class UpdateDeliveryRequestStatusDto {
  @ApiProperty({
    enum: DeliveryRequestStatus,
    description: 'New delivery request status.',
  })
  @IsEnum(DeliveryRequestStatus)
  status: DeliveryRequestStatus;

  @ApiPropertyOptional({
    example: 2500,
    description: 'Agreed delivery price, when applicable.',
    minimum: 0.01,
    maximum: 100000000,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000000)
  agreedPrice?: number;
}
