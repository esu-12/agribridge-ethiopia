import { IsBoolean } from 'class-validator';

export class UpdateTransportAvailabilityDto {
  @IsBoolean()
  isAvailable: boolean;
}
