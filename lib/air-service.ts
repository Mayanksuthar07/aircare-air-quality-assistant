import { type AirData, type City } from "./air.ts";
import { parseAir, airProviderUrl } from "./air-data.ts";
export { parseAir } from "./air-data.ts";

const cache = new Map<City, { data: AirData; expires: number }>();
const pending = new Map<City, Promise<AirData>>();
export async function getAir(city: City): Promise<AirData> {
  const entry = cache.get(city);
  if (
    entry &&
    entry.expires > Date.now() &&
    Date.now() / 1000 - entry.data.time <= 7200
  )
    return entry.data;
  if (pending.has(city)) return pending.get(city)!;
  const task = (async () => {
    const response = await fetch(airProviderUrl(city), {
      signal: AbortSignal.timeout(8000),
    });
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
