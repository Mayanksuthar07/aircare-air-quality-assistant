import test from "node:test";
import assert from "node:assert/strict";
import { CITIES, type City, type PresetCity } from "../lib/air.ts";
import {
  parseWeather,
  weatherCondition,
  weatherLabel,
  weatherProviderUrl,
} from "../lib/weather.ts";
import { loadBrowserWeather } from "../lib/weather-client.ts";
import { loadBrowserAir } from "../lib/air-client.ts";

const now = 1795910400;
function weatherBody(overrides: Record<string, unknown> = {}) {
  return {
    current: {
      time: now,
      interval: 900,
      temperature_2m: 21.5,
      relative_humidity_2m: 60,
      wind_speed_10m: 12,
      precipitation: 0,
      cloud_cover: 25,
      is_day: 1,
      weather_code: 2,
      ...overrides,
    },
  };
}

test("weather parser preserves units, city, provenance times and day/night", () => {
  const data = parseWeather(weatherBody(), "noida", now);
  assert.deepEqual(data, {
    city: "noida",
    time: now,
    fetchedAt: now,
    interval: 900,
    code: 2,
    condition: "cloudy",
    label: "Partly cloudy",
    temperature: 21.5,
    humidity: 60,
    wind: 12,
    precipitation: 0,
    cloudCover: 25,
    isDay: true,
  });
  assert.equal(
    parseWeather(weatherBody({ is_day: 0 }), "kochi", now).isDay,
    false,
  );
  assert.equal(
    parseWeather(weatherBody({ temperature_2m: -5 }), "delhi", now).temperature,
    -5,
  );
});

test("weather missing or invalid optional measurements never become zero or night", () => {
  const optional = [
    "temperature_2m",
    "relative_humidity_2m",
    "wind_speed_10m",
    "precipitation",
    "cloud_cover",
  ];
  for (const value of [null, undefined, "12", NaN, Infinity]) {
    const body = weatherBody(
      Object.fromEntries(optional.map((field) => [field, value])),
    );
    const data = parseWeather(body, "pune", now);
    for (const field of [
      "temperature",
      "humidity",
      "wind",
      "precipitation",
      "cloudCover",
    ] as const)
      assert.equal(data[field], null, field);
  }
  const data = parseWeather(
    weatherBody({
      relative_humidity_2m: 101,
      cloud_cover: -1,
      wind_speed_10m: -2,
      precipitation: -3,
      temperature_2m: 999,
    }),
    "pune",
    now,
  );
  assert.equal(data.humidity, null);
  assert.equal(data.cloudCover, null);
  assert.equal(data.wind, null);
  assert.equal(data.precipitation, null);
  assert.equal(data.temperature, null);
  for (const is_day of [null, undefined, "0", true, 2, -1])
    assert.equal(
      parseWeather(weatherBody({ is_day }), "pune", now).isDay,
      null,
    );
  for (const interval of [
    null,
    undefined,
    "900",
    0,
    -1,
    3601,
    900.5,
    NaN,
    Infinity,
  ])
    assert.equal(
      parseWeather(weatherBody({ interval }), "pune", now).interval,
      null,
    );
  assert.equal(
    parseWeather(weatherBody({ interval: 3600 }), "pune", now).interval,
    3600,
  );
  const zero = parseWeather(
    weatherBody(Object.fromEntries(optional.map((field) => [field, 0]))),
    "pune",
    now,
  );
  assert.equal(zero.temperature, 0);
  assert.equal(zero.humidity, 0);
  assert.equal(zero.wind, 0);
  assert.equal(zero.cloudCover, 0);
});

test("weather rejects invalid critical fields and stale or future timestamps", () => {
  for (const time of [
    null,
    undefined,
    "1795910400",
    NaN,
    Infinity,
    now - 7201,
    now + 301,
  ])
    assert.throws(() => parseWeather(weatherBody({ time }), "delhi", now));
  for (const weather_code of [
    null,
    undefined,
    "0",
    NaN,
    Infinity,
    0.5,
    -1,
    12,
    100,
  ])
    assert.throws(() =>
      parseWeather(weatherBody({ weather_code }), "delhi", now),
    );
  for (const data of [
    null,
    undefined,
    {},
    { current: null },
    { current: "clear" },
  ])
    assert.throws(() => parseWeather(data, "delhi", now));
  assert.equal(
    parseWeather(weatherBody({ time: now - 7200 }), "delhi", now).time,
    now - 7200,
  );
  assert.equal(
    parseWeather(weatherBody({ time: now + 300 }), "delhi", now).time,
    now + 300,
  );
});

test("all documented WMO weather groups map without treating unknown codes as clear", () => {
  const groups = {
    clear: [0, 1],
    cloudy: [2, 3],
    fog: [45, 48],
    rain: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82],
    snow: [71, 73, 75, 77, 85, 86],
    storm: [95, 96, 97, 99],
  };
  for (const [condition, codes] of Object.entries(groups))
    for (const code of codes) {
      assert.equal(weatherCondition(code), condition);
      assert.ok(weatherLabel(code));
      assert.equal(
        parseWeather(weatherBody({ weather_code: code }), "delhi", now)
          .condition,
        condition,
      );
    }
  assert.equal(weatherCondition(12), null);
  assert.equal(weatherLabel(12), null);
});

test("weather URLs use only allowlisted coordinates and the fixed official endpoint", () => {
  for (const city of Object.keys(CITIES) as PresetCity[]) {
    const url = new URL(weatherProviderUrl(city));
    assert.equal(url.origin, "https://api.open-meteo.com");
    assert.equal(url.pathname, "/v1/forecast");
    assert.equal(url.searchParams.get("latitude"), String(CITIES[city].lat));
    assert.equal(url.searchParams.get("longitude"), String(CITIES[city].lon));
    assert.equal(url.searchParams.get("timeformat"), "unixtime");
    assert.equal(url.searchParams.get("timezone"), "Asia/Kolkata");
    assert.equal(url.searchParams.get("wind_speed_unit"), "kmh");
    assert.equal(url.searchParams.has("apikey"), false);
  }
  for (const city of [
    "https://example.com",
    "__proto__",
    "constructor",
    "127.0.0.1",
  ])
    assert.throws(() => weatherProviderUrl(city as City));
});

test("weather cache lasts ten minutes and force bypasses local and browser caches", async (t) => {
  let clock = now * 1000;
  t.mock.method(Date, "now", () => clock);
  const caches: RequestCache[] = [];
  const fetched = t.mock.method(
    globalThis,
    "fetch",
    async (_url: unknown, init?: RequestInit) => {
      caches.push(init?.cache ?? "default");
      return Response.json(weatherBody({ time: clock / 1000 }));
    },
  );
  const signal = new AbortController().signal;
  const first = await loadBrowserWeather("noida", signal);
  assert.equal(await loadBrowserWeather("noida", signal), first);
  assert.equal(fetched.mock.callCount(), 1);
  await loadBrowserWeather("noida", signal, { force: true });
  assert.equal(fetched.mock.callCount(), 2);
  assert.equal(caches[1], "no-store");
  clock += 10 * 60_000;
  await loadBrowserWeather("noida", signal);
  assert.equal(fetched.mock.callCount(), 3);
});

test("weather force refresh respects provider Retry-After instead of retrying immediately", async (t) => {
  let clock = now * 1000;
  t.mock.method(Date, "now", () => clock);
  let limited = true;
  const fetched = t.mock.method(globalThis, "fetch", async () =>
    limited
      ? new Response(null, { status: 429, headers: { "retry-after": "120" } })
      : Response.json(weatherBody({ time: clock / 1000 })),
  );
  const signal = new AbortController().signal;
  await assert.rejects(loadBrowserWeather("gurugram", signal), /busy/);
  await assert.rejects(
    loadBrowserWeather("gurugram", signal, { force: true }),
    /busy/,
  );
  assert.equal(fetched.mock.callCount(), 1);
  clock += 121_000;
  limited = false;
  assert.equal(
    (await loadBrowserWeather("gurugram", signal, { force: true })).city,
    "gurugram",
  );
  assert.equal(fetched.mock.callCount(), 2);
});

test("aborted weather responses are never cached", async (t) => {
  t.mock.method(Date, "now", () => now * 1000);
  const cancelled = new AbortController();
  let abortFirst = true;
  const fetched = t.mock.method(globalThis, "fetch", async () => {
    if (abortFirst) cancelled.abort();
    return Response.json(weatherBody());
  });
  await assert.rejects(loadBrowserWeather("surat", cancelled.signal), {
    name: "AbortError",
  });
  abortFirst = false;
  await loadBrowserWeather("surat", new AbortController().signal);
  assert.equal(fetched.mock.callCount(), 2);
});

test("air force refresh bypasses its cache and uses browser no-store", async (t) => {
  t.mock.method(Date, "now", () => now * 1000);
  const caches: RequestCache[] = [];
  const fetched = t.mock.method(
    globalThis,
    "fetch",
    async (_url: unknown, init?: RequestInit) => {
      caches.push(init?.cache ?? "default");
      return Response.json({
        current: { time: now, us_aqi: 100, pm2_5: 20, pm10: 30 },
        hourly: { time: [], us_aqi: [] },
      });
    },
  );
  const signal = new AbortController().signal;
  await loadBrowserAir("hyderabad", signal);
  await loadBrowserAir("hyderabad", signal);
  assert.equal(fetched.mock.callCount(), 1);
  await loadBrowserAir("hyderabad", signal, { force: true });
  assert.equal(fetched.mock.callCount(), 2);
  assert.equal(caches[1], "no-store");
});
