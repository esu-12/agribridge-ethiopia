
import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Refresh token received during authentication.',
    example: 'your-refresh-token',
    minLength: 1,
    writeOnly: true,
  })
  @IsString()
  @MinLength(1)
  refreshToken: string;
}
