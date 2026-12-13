import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateMembershipDto {
  @ApiProperty({
    example: 'c1234567-89ab-4cde-8f01-234567890abc',
    description: 'ID of the cooperative the farmer wants to join.',
    format: 'uuid',
  })
  @IsUUID()
  cooperativeId: string;

  @ApiPropertyOptional({
    example: 'I would like to join this cooperative to access agricultural services.',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
