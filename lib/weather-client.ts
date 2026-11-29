import { isCity, type City } from "./air.ts";
import { parseWeather, type WeatherData } from "./weather.ts";

// Both maps are bounded by the 37-city allowlist and live only in page memory.
const cache = new Map<City, { data: WeatherData; expires: number }>();
const cooldown = new Map<City, number>();

export async function loadBrowserWeather(
  city: City,
  signal: AbortSignal,
  options: { force?: boolean } = {},
): Promise<WeatherData> {
  if (!isCity(city)) throw new Error("Choose a supported city.");
  signal.throwIfAborted();
  const now = Date.now();
  const entry = cache.get(city);
  if (
    !options.force &&
    entry &&
    entry.expires > now &&
    now / 1000 - entry.data.time <= 7200
  )
    return entry.data;
  if ((cooldown.get(city) ?? 0) > now)
    throw new Error(
      "The weather provider is busy. Please wait before refreshing.",
    );
  if (typeof navigator !== "undefined" && navigator.onLine === false)
    throw new Error("You’re offline. Reconnect to update the weather.");
  const response = await fetch(`/api/weather?city=${city}`, {
    signal,
    credentials: "omit",
    cache: options.force ? "no-store" : "default",
  });
  signal.throwIfAborted();
  if (response.status === 429) {
    const retryAfter = response.headers.get("retry-after");
    const parsed =
      retryAfter && !Number.isFinite(Number(retryAfter))
        ? (Date.parse(retryAfter) - Date.now()) / 1000
        : Number(retryAfter);
    const seconds = Number.isFinite(parsed) && parsed > 0 ? parsed : 60;
    cooldown.set(city, Date.now() + Math.max(60, seconds) * 1000);
    throw new Error(
      "The weather provider is busy. Please wait before refreshing.",
    );
  }
  if (!response.ok)
    throw new Error("Current weather is unavailable. Please try again.");
  const body: unknown = await response.json();
  signal.throwIfAborted();
  const data = parseWeather(body, city);
  cache.set(city, { data, expires: Date.now() + 10 * 60_000 });
  cooldown.delete(city);
  return data;
}
