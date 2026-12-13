import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateTransportAvailabilityDto {
  @ApiProperty({
    example: true,
    description: 'Whether the transport provider is currently available.',
  })
  @IsBoolean()
  isAvailable: boolean;
}
