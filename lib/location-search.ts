import { isCity, type City } from "./air.ts";

export function geocodingUrl(query: string): string {
  const name = query.trim();
  if (name.length < 2 || name.length > 100)
    throw new Error("Enter between 2 and 100 characters.");
  const params = new URLSearchParams({
    name,
    count: "10",
    language: "en",
    format: "json",
  });
  return `https://geocoding-api.open-meteo.com/v1/search?${params}`;
}

export function parseLocations(value: unknown): City[] {
  if (!value || typeof value !== "object")
    throw new Error("The location search returned an invalid response.");
  const results = (value as { results?: unknown }).results;
  if (results === undefined) return [];
  if (!Array.isArray(results))
    throw new Error("The location search returned an invalid response.");
  return results.slice(0, 10).flatMap((result) => {
    if (!result || typeof result !== "object") return [];
    const item = result as Record<string, unknown>;
    const region = [item.admin1, item.country]
      .filter(
        (part): part is string => typeof part === "string" && part.length > 0,
      )
      .filter((part, index, all) => all.indexOf(part) === index)
      .join(", ");
    const city = {
      name: item.name,
      region,
      lat: item.latitude,
      lon: item.longitude,
      timezone: item.timezone,
    };
    return isCity(city) ? [city] : [];
  });
}

export async function searchLocations(
  query: string,
  signal: AbortSignal,
  timeoutMs = 10000,
): Promise<City[]> {
  signal.throwIfAborted();
  const controller = new AbortController();
  const cancel = () => controller.abort(signal.reason);
  signal.addEventListener("abort", cancel, { once: true });
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    const response = await fetch(geocodingUrl(query), {
      signal: controller.signal,
      credentials: "omit",
    });
    controller.signal.throwIfAborted();
    if (!response.ok)
      throw new Error(
        response.status === 429
          ? "Location search is busy. Wait a moment and try again."
          : "City search is unavailable. Check your connection and try again.",
      );
    const body: unknown = await response.json();
    controller.signal.throwIfAborted();
    return parseLocations(body);
  } catch (error) {
    signal.throwIfAborted();
    if (timedOut)
      throw new Error(
        "City search took too long. Check your connection and try again.",
      );
    throw error;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", cancel);
  }
}

export function approximateLocation(
  latitude: number,
  longitude: number,
  timezone: string,
): City {
  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  )
    throw new Error(
      "Your device returned an invalid location. Try searching for your city.",
    );
  const city = {
    name: "Near me",
    region: "Approximate device location",
    lat: Math.round(latitude * 100) / 100,
    lon: Math.round(longitude * 100) / 100,
    timezone,
  };
  if (!isCity(city))
    throw new Error(
      "Your device location could not be used. Search for your city instead.",
    );
  return city;
}

export function locationError(code: number): string {
  if (code === 1)
    return "Location permission was denied. Allow location in your browser settings, or search for your city.";
  if (code === 3)
    return "Finding your location took too long. Try again or search for your city.";
  return "Your device could not find your location. Check location services or search for your city.";
}

export function getDeviceLocation(
  geolocation: Pick<Geolocation, "getCurrentPosition"> | undefined,
  timezone: string,
): Promise<City> {
  if (!geolocation)
    return Promise.reject(
      new Error(
        "This browser cannot access your location. Search for your city instead.",
      ),
    );
  return new Promise((resolve, reject) => {
    geolocation.getCurrentPosition(
      (position) => {
        try {
          resolve(
            approximateLocation(
              position.coords.latitude,
              position.coords.longitude,
              timezone,
            ),
          );
        } catch (error) {
          reject(error);
        }
      },
      (error) => reject(new Error(locationError(error.code))),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  });
}
