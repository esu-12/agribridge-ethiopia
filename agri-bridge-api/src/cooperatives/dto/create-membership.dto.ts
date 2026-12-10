
import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateMembershipDto {
  @IsUUID()
  cooperativeId: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
