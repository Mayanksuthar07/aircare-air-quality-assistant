import { isCity, type AirData, type City } from "./air.ts";
import { parseAir } from "./air-data.ts";

// Bounded by the 37 supported cities; no persistent or personal data.
const cache = new Map<City, { data: AirData; expires: number }>();
const cooldown = new Map<City, number>();
export async function loadBrowserAir(
  city: City,
  signal: AbortSignal,
  options: { force?: boolean } = {},
): Promise<AirData> {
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
      "The data provider is busy. Please wait before refreshing.",
    );
  if (typeof navigator !== "undefined" && navigator.onLine === false)
    throw new Error("You’re offline. Reconnect to update air quality.");
  // The app endpoint validates the city and redirects to the official CORS API.
  // The browser fetches public data directly; it sends no profile or question.
  const response = await fetch(`/api/air?city=${city}`, {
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
      "The data provider is busy. Please wait before refreshing.",
    );
  }
  if (!response.ok)
    throw new Error("Live air-quality data is unavailable. Please try again.");
  const body: unknown = await response.json();
  signal.throwIfAborted();
  const data = parseAir(body, city);
  cache.set(city, { data, expires: Date.now() + 15 * 60_000 });
  cooldown.delete(city);
  return data;
}
