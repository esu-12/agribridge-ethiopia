import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { UserRole } from '../../users/entities/user.entity';

export class RegisterDto {
  @ApiProperty({
    description: 'Full name of the user.',
    example: 'Abebe Kebede',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName: string;

  @ApiProperty({
    description: 'Unique email address.',
    example: 'abebe@example.com',
    maxLength: 255,
  })
  @IsEmail()
  @MaxLength(255)
  email: string;

  @ApiProperty({
    description: 'Account password. Minimum 8 characters.',
    example: 'SecurePassword123!',
    minLength: 8,
    maxLength: 128,
    writeOnly: true,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @ApiPropertyOptional({
    description: 'Public registration role. Only FARMER and BUYER are allowed.',
    enum: [UserRole.FARMER, UserRole.BUYER],
    default: UserRole.FARMER,
  })
  @IsOptional()
  @IsIn([UserRole.FARMER, UserRole.BUYER])
  role?: UserRole.FARMER | UserRole.BUYER;
}
