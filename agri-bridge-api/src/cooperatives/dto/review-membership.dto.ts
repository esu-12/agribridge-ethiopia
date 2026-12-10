
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum MembershipDecision {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class ReviewMembershipDto {
  @IsEnum(MembershipDecision)
  status: MembershipDecision;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
