import { cityKey, cityQuery, isCity, type City } from "./air.ts";
import { parseWeather, type WeatherData } from "./weather.ts";

// At most 20 recent coordinate selections, in page memory only.
const cache = new Map<string, { data: WeatherData; expires: number }>();
const cooldown = new Map<string, number>();

export async function loadBrowserWeather(
  city: City,
  signal: AbortSignal,
  options: { force?: boolean } = {},
): Promise<WeatherData> {
  if (!isCity(city)) throw new Error("Choose a valid location.");
  signal.throwIfAborted();
  const key = cityKey(city);
  const now = Date.now();
  for (const [id, until] of cooldown) if (until <= now) cooldown.delete(id);
  const entry = cache.get(key);
  if (
    !options.force &&
    entry &&
    entry.expires > now &&
    now / 1000 - entry.data.time <= 7200
  )
    return entry.data.city === city ? entry.data : { ...entry.data, city };
  if ((cooldown.get(key) ?? 0) > now)
    throw new Error(
      "The weather provider is busy. Please wait before refreshing.",
    );
  if (typeof navigator !== "undefined" && navigator.onLine === false)
    throw new Error("You’re offline. Reconnect to update the weather.");
  const response = await fetch(`/api/weather?${cityQuery(city)}`, {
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
    if (cooldown.size >= 20 && !cooldown.has(key))
      cooldown.delete(cooldown.keys().next().value!);
    cooldown.set(key, Date.now() + Math.max(60, seconds) * 1000);
    throw new Error(
      "The weather provider is busy. Please wait before refreshing.",
    );
  }
  if (!response.ok)
    throw new Error("Current weather is unavailable. Please try again.");
  const body: unknown = await response.json();
  signal.throwIfAborted();
  const data = parseWeather(body, city);
  if (cache.size >= 20 && !cache.has(key))
    cache.delete(cache.keys().next().value!);
  cache.set(key, { data, expires: Date.now() + 10 * 60_000 });
  cooldown.delete(key);
  return data;
}
