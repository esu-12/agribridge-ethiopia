
import {
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ForecastQueryDto } from '../forecast-query.dto/forecast-query.dto';

export class PublishWeatherAdvisoryDto extends ForecastQueryDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  region: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  zone?: string;
}
