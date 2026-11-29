import {
  cityInfo,
  cityKey,
  isCity,
  validAQI,
  type AirData,
  type City,
} from "./air.ts";

const pollutant = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;

export function parseAir(
  data: unknown,
  city: City,
  now = Date.now() / 1000,
): AirData {
  const d = data as {
    current?: {
      time?: unknown;
      us_aqi?: unknown;
      pm2_5?: unknown;
      pm10?: unknown;
    };
    hourly?: { time?: unknown[]; us_aqi?: unknown[] };
  };
  if (
    !d?.current ||
    !validAQI(d.current.us_aqi) ||
    typeof d.current.time !== "number" ||
    !Number.isFinite(d.current.time) ||
    Math.abs(now - d.current.time) > 7200
  )
    throw new Error("Unavailable or stale air-quality data");
  const hours =
    Array.isArray(d.hourly?.time) && Array.isArray(d.hourly?.us_aqi)
      ? d.hourly.time
          .flatMap((t, i) =>
            typeof t === "number" &&
            Number.isFinite(t) &&
            validAQI(d.hourly!.us_aqi![i]) &&
            t >= now &&
            t <= now + 86400
              ? [{ time: t, aqi: Math.round(d.hourly!.us_aqi![i] as number) }]
              : [],
          )
          .sort((a, b) => a.time - b.time)
      : [];
  return {
    city,
    aqi: Math.round(d.current.us_aqi),
    pm25: pollutant(d.current.pm2_5),
    pm10: pollutant(d.current.pm10),
    time: d.current.time,
    fetchedAt: Math.floor(now),
    hours,
    source: "live",
  };
}

/** The only permitted external air-data destination; no caller-supplied URL. */
export function airProviderUrl(city: City) {
  const place = cityInfo(city);
  const params = new URLSearchParams({
    latitude: String(place.lat),
    longitude: String(place.lon),
    current: "us_aqi,pm2_5,pm10",
    hourly: "us_aqi",
    forecast_days: "2",
    timeformat: "unixtime",
    timezone: place.timezone,
  });
  return `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`;
}

/** Validate a browser-supplied reading. This checks shape/freshness, not provenance. */
export function validateDisplayedAir(
  value: unknown,
  city: City,
  now = Date.now() / 1000,
): AirData | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (
    !isCity(v.city) ||
    cityKey(v.city) !== cityKey(city) ||
    v.source !== "live" ||
    !validAQI(v.aqi) ||
    typeof v.time !== "number" ||
    !Number.isFinite(v.time) ||
    v.time < now - 7200 ||
    v.time > now + 300 ||
    !Array.isArray(v.hours) ||
    v.hours.length > 48
  )
    return null;
  const hours: AirData["hours"] = [];
  for (const entry of v.hours) {
    if (
      !entry ||
      typeof entry !== "object" ||
      typeof entry.time !== "number" ||
      !Number.isFinite(entry.time) ||
      !validAQI(entry.aqi)
    )
      return null;
    if (entry.time >= now && entry.time <= now + 86400)
      hours.push({ time: entry.time, aqi: Math.round(entry.aqi) });
  }
  return {
    city,
    source: "live",
    aqi: Math.round(v.aqi),
    time: v.time,
    fetchedAt: Math.floor(now),
    pm25: pollutant(v.pm25),
    pm10: pollutant(v.pm10),
    hours: hours.sort((a, b) => a.time - b.time),
  };
}
