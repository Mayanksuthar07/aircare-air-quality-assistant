import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Droplets,
  Moon,
  Snowflake,
  Sun,
  Wind,
} from "lucide-react";
import { timeLabel, cityInfo } from "../lib/air";
import type { WeatherData } from "../lib/weather";

export function WeatherReadings({
  weather,
  loading,
  error,
}: {
  weather: WeatherData | null;
  loading: boolean;
  error: string;
}) {
  if (!weather)
    return (
      <section
        className="weather-readings weather-readings--empty"
        aria-label="Current weather"
        aria-busy={loading}
      >
        <Cloud size={22} aria-hidden="true" />
        <p role="status">
          {loading
            ? "Checking current weather…"
            : error || "Weather unavailable. Use Refresh to retry."}
        </p>
      </section>
    );
  const Icon =
    weather.condition === "rain"
      ? CloudRain
      : weather.condition === "snow"
        ? Snowflake
        : weather.condition === "storm"
          ? CloudLightning
          : weather.condition === "fog"
            ? CloudFog
            : weather.condition === "cloudy"
              ? Cloud
              : weather.isDay === false
                ? Moon
                : Sun;
  return (
    <section
      className="weather-readings"
      aria-label="Current weather"
      aria-busy={loading}
    >
      <div className="weather-readings__main">
        <Icon size={26} aria-hidden="true" />
        <div className="weather-readings__condition">
          <strong>{weather.label}</strong>
          <span>Appearance follows current weather</span>
        </div>
        <strong className="weather-readings__temperature">
          {weather.temperature === null ? "—" : weather.temperature.toFixed(1)}
          <small>°C</small>
        </strong>
      </div>
      <div className="weather-readings__metrics">
        <span>
          <Wind size={16} aria-hidden="true" /> Wind{" "}
          <strong>
            {weather.wind === null ? "—" : weather.wind.toFixed(1)} km/h
          </strong>
        </span>
        <span>
          <Droplets size={16} aria-hidden="true" /> Precipitation{" "}
          <strong>
            {weather.precipitation === null
              ? "—"
              : weather.precipitation.toFixed(1)}{" "}
            mm
          </strong>
        </span>
      </div>
      {error && (
        <p className="weather-readings__error" role="status">
          Refresh failed. Showing the last available estimate. {error}
        </p>
      )}
      {weather.interval !== null && (
        <p className="weather-interval">
          Precipitation total over the preceding {weather.interval / 60}{" "}
          minutes.
        </p>
      )}
      <p className="weather-readings__source">
        Open-Meteo model · valid{" "}
        {timeLabel(weather.time, false, false, cityInfo(weather.city).timezone)}{" "}
        · checked{" "}
        {timeLabel(
          weather.fetchedAt,
          false,
          true,
          cityInfo(weather.city).timezone,
        )}{" "}
        · {cityInfo(weather.city).timezone}
      </p>
    </section>
  );
}
