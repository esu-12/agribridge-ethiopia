
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNumber,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { VehicleType } from '../entities/transport-provider.entity';

export class CreateTransportProviderDto {
  @IsEnum(VehicleType)
  vehicleType: VehicleType;

  @IsString()
  @MinLength(3)
  @MaxLength(100)
  vehicleRegistration: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.1)
  @Max(1000)
  capacityTons: number;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @MinLength(2, { each: true })
  @MaxLength(100, { each: true })
  serviceRegions: string[];
}
