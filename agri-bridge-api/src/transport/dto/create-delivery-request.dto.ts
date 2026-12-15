import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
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
  @ApiProperty({
    example: 'Transport of harvested maize',
    description: 'Description of the cargo to be transported.',
    minLength: 3,
    maxLength: 180,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  cargoDescription: string;

  @ApiProperty({
    example: 5.5,
    description: 'Cargo quantity measured in tons.',
    minimum: 0.01,
    maximum: 100000,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100000)
  quantityTons: number;

  @ApiProperty({
    example: 'Oromia',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  pickupRegion: string;

  @ApiPropertyOptional({
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  pickupZone?: string;

  @ApiPropertyOptional({
    example: 'Bishoftu, near the main warehouse',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  pickupAddress?: string;

  @ApiProperty({
    example: 'Addis Ababa',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  destinationRegion: string;

  @ApiPropertyOptional({
    example: 'Addis Ababa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  destinationZone?: string;

  @ApiPropertyOptional({
    example: 'Addis Ababa, Merkato',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  destinationAddress?: string;

  @ApiProperty({
    example: '2027-01-15T08:00:00.000Z',
    description: 'Requested pickup date and time in ISO 8601 format.',
  })
  @IsDateString()
  requestedPickupAt: string;

  @ApiPropertyOptional({
    example: 'Please contact me before arrival.',
    maxLength: 3000,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(3000)
  notes?: string;
}
