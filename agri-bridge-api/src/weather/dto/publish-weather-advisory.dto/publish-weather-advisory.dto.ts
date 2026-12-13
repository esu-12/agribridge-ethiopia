
import {
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

import { ForecastQueryDto } from '../forecast-query.dto/forecast-query.dto';

export class PublishWeatherAdvisoryDto extends ForecastQueryDto {
  @ApiProperty({
    description: 'Region targeted by the weather advisory.',
    example: 'Oromia',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  region: string;

  @ApiPropertyOptional({
    description: 'Optional zone targeted by the weather advisory.',
    example: 'East Shewa',
    minLength: 2,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  zone?: string;
}
