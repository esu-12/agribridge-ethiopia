export interface WeatherLocationInput {
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface WeatherCurrentConditions {
  temperature?: number;
  relativeHumidity?: number;
  apparentTemperature?: number;
  isDay?: number;
  precipitation?: number;
  weatherCode?: number;
  windSpeed?: number;
  [key: string]: unknown;
}

export interface WeatherForecast {
  current?: WeatherCurrentConditions;
  daily?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface WeatherAdvisory {
  [key: string]: unknown;
}
