import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

import {
  AnnouncementPriority,
  AnnouncementType,
} from '../../entities/community-announcement.entity/community-announcement.entity';

export class CreateCommunityAnnouncementDto {
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  title: string;

  @IsString()
  @MinLength(10)
  @MaxLength(10000)
  content: string;

  @IsEnum(AnnouncementType)
  type: AnnouncementType;

  @IsOptional()
  @IsEnum(AnnouncementPriority)
  priority?: AnnouncementPriority;

  @ValidateIf((dto) => dto.region !== undefined || dto.zone !== undefined)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  region?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  zone?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
