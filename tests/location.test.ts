import test from "node:test";
import assert from "node:assert/strict";
import {
  cityInfo,
  cityKey,
  cityQuery,
  isCity,
  parseCityQuery,
  bestWindow,
  DEFAULT_PROFILE,
  type Location,
} from "../lib/air.ts";
import { airProviderUrl, validateDisplayedAir } from "../lib/air-data.ts";
import { weatherProviderUrl } from "../lib/weather.ts";
import { loadBrowserAir } from "../lib/air-client.ts";

const london: Location = {
  name: "London",
  region: "England, United Kingdom",
  lat: 51.50853,
  lon: -0.12574,
  timezone: "Europe/London",
};

test("dynamic locations validate coordinates, text and real timezone identifiers", () => {
  assert.equal(isCity(london), true);
  assert.equal(cityInfo("delhi").timezone, "Asia/Kolkata");
  for (const change of [
    { lat: 91 },
    { lat: NaN },
    { lon: -181 },
    { lon: Infinity },
    { name: "" },
    { name: "x".repeat(121) },
    { region: "x\nY" },
    { timezone: "Mars/Capital" },
    { timezone: "+01:00" },
    { timezone: "" },
    { url: "https://evil.test" },
  ])
    assert.equal(isCity({ ...london, ...change }), false);
  assert.equal(isCity({ ...london, lat: -90, lon: 180 }), true);
});

test("coordinate queries round-trip without including the user's location label", () => {
  const query = cityQuery(london);
  assert.equal(query.includes("London"), true); // timezone only
  assert.equal(new URLSearchParams(query).has("name"), false);
  const parsed = parseCityQuery(new URLSearchParams(query));
  assert.ok(parsed);
  assert.equal(cityKey(parsed), cityKey(london));
  assert.equal(
    parseCityQuery(new URLSearchParams(cityQuery("delhi"))),
    "delhi",
  );
  for (const query of [
    "",
    "city=__proto__",
    "city=delhi&lat=1&lon=2",
    "lat=&lon=0",
    "lat=0&lon=NaN",
    "lat=0&lon=181",
    "lat=1&lat=2&lon=3",
    "lat=https://evil.test&lon=2",
    "lat=1&lon=2&timezone=Moon",
  ]) {
    assert.equal(parseCityQuery(new URLSearchParams(query)), null, query);
  }
});

test("global locations keep air and weather requests on fixed official hosts", () => {
  const air = new URL(airProviderUrl(london));
  const weather = new URL(weatherProviderUrl(london));
  assert.equal(air.origin, "https://air-quality-api.open-meteo.com");
  assert.equal(weather.origin, "https://api.open-meteo.com");
  for (const url of [air, weather]) {
    assert.equal(url.searchParams.get("latitude"), String(london.lat));
    assert.equal(url.searchParams.get("longitude"), String(london.lon));
    assert.equal(url.searchParams.get("timezone"), london.timezone);
  }
});

test("Gemini reading validation accepts serialized locations and rejects mismatched coordinates", () => {
  const now = 1795910400;
  const reading = {
    city: structuredClone(london),
    source: "live",
    aqi: 35,
    time: now,
    hours: [],
  };
  assert.equal(validateDisplayedAir(reading, london, now)?.aqi, 35);
  assert.equal(
    validateDisplayedAir(reading, { ...london, lon: 10 }, now),
    null,
  );
  assert.equal(
    validateDisplayedAir(reading, { ...london, timezone: "Asia/Tokyo" }, now),
    null,
  );
});

test("morning recommendations follow the selected location timezone", () => {
  const now = Date.UTC(2026, 10, 29, 0) / 1000;
  const hours = [
    { time: now + 3600, aqi: 20 },
    { time: now + 9 * 3600, aqi: 60 },
  ];
  const profile = { ...DEFAULT_PROFILE, time: "morning" as const };
  assert.equal(bestWindow(hours, profile, now, "Asia/Tokyo")?.time, now + 3600);
  assert.equal(
    bestWindow(hours, profile, now, "Europe/London")?.time,
    now + 9 * 3600,
  );
});

test("morning recommendations follow a location's daylight-saving transition", () => {
  const profile = { ...DEFAULT_PROFILE, time: "morning" as const };
  for (const [day, expectedHour] of [
    [24, 10],
    [1, 11],
  ] as const) {
    const month = day === 24 ? 9 : 10;
    const now = Date.UTC(2026, month, day, 0) / 1000;
    const hours = [
      { time: now + 10 * 3600, aqi: 20 },
      { time: now + 11 * 3600, aqi: 30 },
    ];
    assert.equal(
      bestWindow(hours, profile, now, "America/New_York")?.time,
      now + expectedHour * 3600,
    );
  }
});

test("dynamic air cache shares coordinates but returns the current selection label", async (t) => {
  const now = 1795910400;
  t.mock.method(Date, "now", () => now * 1000);
  const fetched = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ current: { time: now, us_aqi: 42 } }),
  );
  const signal = new AbortController().signal;
  const first = await loadBrowserAir(london, signal);
  const renamed = { ...london, name: "Near me" };
  const second = await loadBrowserAir(renamed, signal);
  assert.equal(fetched.mock.callCount(), 1);
  assert.equal(second.city, renamed);
  assert.equal(first.aqi, second.aqi);
});
