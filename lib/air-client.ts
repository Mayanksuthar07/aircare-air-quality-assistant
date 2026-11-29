import { type AirData, type City } from "./air";
import { parseAir } from "./air-data";

// Bounded by the eight supported cities; no persistent or personal data.
const cache = new Map<City, { data: AirData; expires: number }>();
const cooldown = new Map<City, number>();
export async function loadBrowserAir(
  city: City,
  signal: AbortSignal,
): Promise<AirData> {
  const now = Date.now();
  const entry = cache.get(city);
  if (entry && entry.expires > now && now / 1000 - entry.data.time <= 7200)
    return entry.data;
  if ((cooldown.get(city) ?? 0) > now)
    throw new Error(
      "The data provider is busy. Please wait before refreshing, or try a sample.",
    );
  // The app endpoint validates the city and redirects to the official CORS API.
  // The browser fetches public data directly; it sends no profile or question.
  const response = await fetch(`/api/air?city=${city}`, {
    signal,
    credentials: "omit",
  });
  if (response.status === 429) {
    const retryAfter = response.headers.get("retry-after");
    const parsed =
      retryAfter && !Number.isFinite(Number(retryAfter))
        ? (Date.parse(retryAfter) - Date.now()) / 1000
        : Number(retryAfter);
    const seconds = Number.isFinite(parsed) && parsed > 0 ? parsed : 60;
    cooldown.set(city, Date.now() + Math.max(60, seconds) * 1000);
    throw new Error(
      "The data provider is busy. Please wait before refreshing, or try a sample.",
    );
  }
  if (!response.ok)
    throw new Error(
      "Live air-quality data is unavailable. Please retry or choose a sample.",
    );
  const data = parseAir(await response.json(), city);
  cache.set(city, { data, expires: Date.now() + 15 * 60_000 });
  return data;
}
