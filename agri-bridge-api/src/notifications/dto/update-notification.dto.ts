import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateNotificationDto {
  @ApiPropertyOptional({
    description: 'Whether the notification has been read.',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}
