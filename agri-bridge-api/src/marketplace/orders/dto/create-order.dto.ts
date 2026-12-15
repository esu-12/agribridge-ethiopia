import {
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({
    description: 'UUID of the product being ordered.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @IsUUID()
  productId: string;

  @ApiProperty({
    description: 'Quantity requested. Must be greater than zero.',
    example: 10,
    minimum: 0.01,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  quantity: number;

  @ApiProperty({
    description: 'Region where the order should be delivered.',
    example: 'Oromia',
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  deliveryRegion: string;

  @ApiPropertyOptional({
    description: 'Delivery zone.',
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  deliveryZone?: string;

  @ApiPropertyOptional({
    description: 'Detailed delivery address.',
    example: 'Bora Woreda, near the main agricultural market.',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  deliveryAddress?: string;

  @ApiPropertyOptional({
    description: 'Additional instructions for the order.',
    example: 'Please contact me before delivery.',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2000)
  notes?: string;
}
