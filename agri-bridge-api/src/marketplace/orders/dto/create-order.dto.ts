import {
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateOrderDto {
  @IsUUID()
  productId: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  quantity: number;

  @IsString()
  @MaxLength(100)
  deliveryRegion: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  deliveryZone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  deliveryAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
