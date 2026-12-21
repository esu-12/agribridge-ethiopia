import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../users/entities/user.entity';

const professionalRoles = [
  UserRole.COOPERATIVE,
  UserRole.AGRICULTURAL_EXPERT,
  UserRole.EXTENSION_WORKER,
  UserRole.TRANSPORT_PROVIDER,
];

export class CreateProfessionalApplicationDto {
  @ApiProperty({ example: 'Abebe Kebede', maxLength: 100 })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName: string;

  @ApiProperty({ example: 'applicant@example.com' })
  @IsEmail()
  @MaxLength(255)
  email: string;

  @ApiProperty({
    minLength: 8,
    maxLength: 128,
    description: 'Password used if the application is approved.',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @ApiProperty({ enum: professionalRoles })
  @IsEnum({
    COOPERATIVE: UserRole.COOPERATIVE,
    AGRICULTURAL_EXPERT: UserRole.AGRICULTURAL_EXPERT,
    EXTENSION_WORKER: UserRole.EXTENSION_WORKER,
    TRANSPORT_PROVIDER: UserRole.TRANSPORT_PROVIDER,
  })
  requestedRole: UserRole;

  @ApiPropertyOptional({ example: '+251911234567', maxLength: 30 })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({
    example: 'Bishoftu Agricultural Cooperative',
    maxLength: 180,
  })
  @IsOptional()
  @IsString()
  @MaxLength(180)
  organizationName?: string;

  @ApiPropertyOptional({ example: 'OR-COOP-2026-001', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  registrationNumber?: string;

  @ApiProperty({ example: 'Oromia', maxLength: 100 })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  region: string;

  @ApiProperty({
    example:
      'Please describe your professional experience and why you need this account.',
  })
  @IsString()
  @MinLength(20)
  @MaxLength(4000)
  details: string;
}
