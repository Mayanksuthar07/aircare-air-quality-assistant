import { CITIES, validAQI, type AirData, type City } from "./air.ts";

const cache = new Map<City, { data: AirData; expires: number }>();
const pending = new Map<City, Promise<AirData>>();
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
export async function getAir(city: City): Promise<AirData> {
  const entry = cache.get(city);
  if (entry && entry.expires > Date.now()) return entry.data;
  if (pending.has(city)) return pending.get(city)!;
  const task = (async () => {
    const place = CITIES[city];
    const params = new URLSearchParams({
      latitude: String(place.lat),
      longitude: String(place.lon),
      current: "us_aqi,pm2_5,pm10",
      hourly: "us_aqi",
      forecast_days: "2",
      timeformat: "unixtime",
      timezone: "Asia/Kolkata",
    });
    const response = await fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`,
      { signal: AbortSignal.timeout(8000) },
    );
    if (!response.ok)
      throw new Error(`Air-quality provider returned HTTP ${response.status}`);
    const data = parseAir(await response.json(), city);
    cache.set(city, { data, expires: Date.now() + 15 * 60_000 });
    return data;
  })();
  pending.set(city, task);
  try {
    return await task;
  } finally {
    pending.delete(city);
  }
}
