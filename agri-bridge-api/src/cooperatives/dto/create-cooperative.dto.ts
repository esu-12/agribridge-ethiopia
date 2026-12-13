import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCooperativeDto {
  @ApiProperty({
    example: 'Bishoftu Agricultural Cooperative',
    minLength: 3,
    maxLength: 180,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  name: string;

  @ApiProperty({
    example: 'OR-COOP-2026-001',
    description: 'Official cooperative registration number.',
    minLength: 3,
    maxLength: 100,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  registrationNumber: string;

  @ApiPropertyOptional({
    example: 'A cooperative supporting local farmers and agricultural development.',
    maxLength: 3000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(3000)
  description?: string;

  @ApiProperty({
    example: 'Oromia',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  region: string;

  @ApiPropertyOptional({
    example: 'East Shewa',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  zone?: string;

  @ApiPropertyOptional({
    example: 'Bishoftu',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  woreda?: string;

  @ApiPropertyOptional({
    example: 'Kebele 04',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  kebele?: string;

  @ApiPropertyOptional({
    example: '+251911234567',
    maxLength: 30,
  })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  contactPhone?: string;

  @ApiPropertyOptional({
    example: 'info@bishoftucooperative.et',
    maxLength: 150,
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  contactEmail?: string;
}
