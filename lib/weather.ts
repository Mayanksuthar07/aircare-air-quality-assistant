import { cityInfo, isCity, type City } from "./air.ts";

export type WeatherCondition =
  | "clear"
  | "cloudy"
  | "fog"
  | "rain"
  | "snow"
  | "storm";
export type WeatherData = {
  city: City;
  time: number;
  fetchedAt: number;
  /** Seconds covered by current precipitation, when the provider supplies it. */
  interval: number | null;
  temperature: number | null;
  humidity: number | null;
  wind: number | null;
  precipitation: number | null;
  cloudCover: number | null;
  isDay: boolean | null;
  code: number;
  condition: WeatherCondition;
  label: string;
};

// Open-Meteo's documented WMO codes: https://open-meteo.com/en/docs
const WEATHER_CODES: Record<
  number,
  { condition: WeatherCondition; label: string }
> = {
  0: { condition: "clear", label: "Clear sky" },
  1: { condition: "clear", label: "Mainly clear" },
  2: { condition: "cloudy", label: "Partly cloudy" },
  3: { condition: "cloudy", label: "Overcast" },
  45: { condition: "fog", label: "Fog" },
  48: { condition: "fog", label: "Freezing fog" },
  51: { condition: "rain", label: "Light drizzle" },
  53: { condition: "rain", label: "Moderate drizzle" },
  55: { condition: "rain", label: "Dense drizzle" },
  56: { condition: "rain", label: "Light freezing drizzle" },
  57: { condition: "rain", label: "Dense freezing drizzle" },
  61: { condition: "rain", label: "Slight rain" },
  63: { condition: "rain", label: "Moderate rain" },
  65: { condition: "rain", label: "Heavy rain" },
  66: { condition: "rain", label: "Light freezing rain" },
  67: { condition: "rain", label: "Heavy freezing rain" },
  71: { condition: "snow", label: "Slight snowfall" },
  73: { condition: "snow", label: "Moderate snowfall" },
  75: { condition: "snow", label: "Heavy snowfall" },
  77: { condition: "snow", label: "Snow grains" },
  80: { condition: "rain", label: "Slight rain showers" },
  81: { condition: "rain", label: "Moderate rain showers" },
  82: { condition: "rain", label: "Heavy rain showers" },
  85: { condition: "snow", label: "Slight snow showers" },
  86: { condition: "snow", label: "Heavy snow showers" },
  95: { condition: "storm", label: "Thunderstorm" },
  96: { condition: "storm", label: "Thunderstorm with slight hail" },
  97: { condition: "storm", label: "Heavy thunderstorm" },
  99: { condition: "storm", label: "Thunderstorm with heavy hail" },
};

export function weatherCondition(code: number): WeatherCondition | null {
  return WEATHER_CODES[code]?.condition ?? null;
}

export function weatherLabel(code: number): string | null {
  return WEATHER_CODES[code]?.label ?? null;
}

function measurement(value: unknown, min: number, max: number): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
    ? value
    : null;
}

/** Current model estimates. Missing measurements remain unavailable, never zero. */
export function parseWeather(
  data: unknown,
  city: City,
  now = Date.now() / 1000,
): WeatherData {
  const current =
    data && typeof data === "object"
      ? (data as { current?: unknown }).current
      : null;
  if (!isCity(city) || !current || typeof current !== "object")
    throw new Error("Current weather is unavailable.");
  const v = current as Record<string, unknown>;
  const code = v.weather_code;
  if (
    typeof v.time !== "number" ||
    !Number.isFinite(v.time) ||
    v.time < now - 7200 ||
    v.time > now + 300 ||
    typeof code !== "number" ||
    !Number.isInteger(code) ||
    !Object.hasOwn(WEATHER_CODES, code)
  )
    throw new Error("Current weather is unavailable or stale.");
  const description = WEATHER_CODES[code];
  return {
    city,
    time: v.time,
    fetchedAt: Math.floor(now),
    code,
    interval:
      typeof v.interval === "number" &&
      Number.isInteger(v.interval) &&
      v.interval > 0 &&
      v.interval <= 3600
        ? v.interval
        : null,
    condition: description.condition,
    label: description.label,
    temperature: measurement(v.temperature_2m, -100, 70),
    humidity: measurement(v.relative_humidity_2m, 0, 100),
    wind: measurement(v.wind_speed_10m, 0, 500),
    precipitation: measurement(v.precipitation, 0, 1000),
    cloudCover: measurement(v.cloud_cover, 0, 100),
    isDay: v.is_day === 1 ? true : v.is_day === 0 ? false : null,
  };
}

/** Fixed official destination, validated coordinates and explicit metric units. */
export function weatherProviderUrl(city: City): string {
  if (!isCity(city)) throw new Error("Choose a supported city.");
  const place = cityInfo(city);
  const params = new URLSearchParams({
    latitude: String(place.lat),
    longitude: String(place.lon),
    current:
      "temperature_2m,relative_humidity_2m,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m",
    timeformat: "unixtime",
    timezone: place.timezone,
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    precipitation_unit: "mm",
  });
  return `https://api.open-meteo.com/v1/forecast?${params}`;
}
