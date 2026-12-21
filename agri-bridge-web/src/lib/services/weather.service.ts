import { publicApiGet, apiPost, buildQuery } from "./api.service";
import type {
  WeatherLocationInput,
  WeatherForecast,
  WeatherAdvisory,
} from "@/types/weather";

export const getWeatherForecast = (location: WeatherLocationInput) =>
  publicApiGet<WeatherForecast>(`/weather/forecast${buildQuery({ latitude: location.latitude, longitude: location.longitude, timezone: location.timezone })}`);

export const getWeatherAdvisories = (location: WeatherLocationInput) =>
  publicApiGet<WeatherAdvisory[]>(`/weather/advisories${buildQuery({ latitude: location.latitude, longitude: location.longitude, timezone: location.timezone })}`);

export interface PublishWeatherAdvisoryInput extends WeatherLocationInput {
  region: string;
  zone?: string;
}

export const publishWeatherAdvisory = (input: PublishWeatherAdvisoryInput) =>
  apiPost<WeatherAdvisory>("/weather/advisories/publish", input);
