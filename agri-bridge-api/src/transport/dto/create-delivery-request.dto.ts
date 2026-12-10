
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateDeliveryRequestDto {
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  cargoDescription: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000)
  quantityTons: number;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  pickupRegion: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  pickupZone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  pickupAddress?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  destinationRegion: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  destinationZone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  destinationAddress?: string;

  @IsDateString()
  requestedPickupAt: string;

  @IsOptional()
  @IsString()
  @MaxLength(3000)
  notes?: string;
}
