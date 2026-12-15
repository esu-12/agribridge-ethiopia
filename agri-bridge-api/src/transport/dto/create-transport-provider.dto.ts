import {
  ApiProperty,
} from '@nestjs/swagger';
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
  ArrayMaxSize,
} from 'class-validator';

import { VehicleType } from '../entities/transport-provider.entity';

export class CreateTransportProviderDto {
  @ApiProperty({
    enum: VehicleType,
    description: 'Type of vehicle operated by the transport provider.',
  })
  @IsEnum(VehicleType)
  vehicleType: VehicleType;

  @ApiProperty({
    example: 'OR-12345',
    minLength: 3,
    maxLength: 100,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  vehicleRegistration: string;

  @ApiProperty({
    example: 10,
    description: 'Maximum vehicle cargo capacity in tons.',
    minimum: 0.1,
    maximum: 1000,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.1)
  @Max(1000)
  capacityTons: number;

  @ApiProperty({
    example: ['Oromia', 'Addis Ababa'],
    description: 'Regions where the transport provider offers services.',
    type: [String],
    minItems: 1,
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @MinLength(2, { each: true })
  @MaxLength(100, { each: true })
  @ArrayMaxSize(20)
  serviceRegions: string[];
}
