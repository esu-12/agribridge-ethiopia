import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export enum MembershipDecision {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class ReviewMembershipDto {
  @ApiProperty({
    enum: MembershipDecision,
    example: MembershipDecision.APPROVED,
    description: 'Decision on the farmer’s membership application.',
  })
  @IsEnum(MembershipDecision)
  status: MembershipDecision;

  @ApiPropertyOptional({
    example: 'Membership application approved.',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
