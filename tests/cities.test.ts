import test from "node:test";
import assert from "node:assert/strict";
import { CITIES, isCity, type City, type PresetCity } from "../lib/air.ts";
import { airProviderUrl, validateDisplayedAir } from "../lib/air-data.ts";

test("city coverage has distinct names, canonical IDs and Indian coordinate bounds", () => {
  const entries = Object.entries(CITIES);
  assert.ok(entries.length >= 35 && entries.length <= 40);
  assert.equal(
    new Set(entries.map(([, place]) => place.name)).size,
    entries.length,
  );
  for (const [id, place] of entries) {
    assert.match(id, /^[a-z]+$/);
    assert.equal(isCity(id), true);
    assert.ok(place.region.length > 0);
    assert.ok(
      Number.isFinite(place.lat) && place.lat >= 8 && place.lat <= 37,
      id,
    );
    assert.ok(
      Number.isFinite(place.lon) && place.lon >= 68 && place.lon <= 98,
      id,
    );
  }
  for (const city of [
    "noida",
    "gurugram",
    "ghaziabad",
    "faridabad",
    "hyderabad",
    "kochi",
    "guwahati",
  ])
    assert.equal(isCity(city), true, city);
});

test("every added city stays on the fixed public air-data endpoint", () => {
  for (const id of Object.keys(CITIES) as PresetCity[]) {
    const url = new URL(airProviderUrl(id));
    assert.equal(url.origin, "https://air-quality-api.open-meteo.com");
    assert.equal(url.pathname, "/v1/air-quality");
    assert.equal(url.searchParams.get("latitude"), String(CITIES[id].lat));
    assert.equal(url.searchParams.get("longitude"), String(CITIES[id].lon));
    assert.equal(url.searchParams.get("timezone"), "Asia/Kolkata");
    assert.equal(url.username, "");
    assert.equal(url.password, "");
  }
  for (const value of [
    "https://example.com",
    "127.0.0.1",
    "__proto__",
    "constructor",
    "Gurgaon",
    "Noida",
  ])
    assert.equal(isCity(value), false, value);
});

test("displayed live context supports the expanded allowlist and rejects city mismatch", () => {
  const now = 1795910400;
  for (const city of [
    "noida",
    "gurugram",
    "hyderabad",
    "thiruvananthapuram",
    "visakhapatnam",
  ] as const) {
    const reading = {
      city,
      source: "live",
      aqi: 123,
      time: now,
      fetchedAt: now,
      pm25: 34,
      pm10: null,
      hours: [{ time: now + 3600, aqi: 110 }],
    };
    const accepted = validateDisplayedAir(reading, city, now);
    assert.equal(accepted?.city, city);
    assert.equal(accepted?.aqi, 123);
    assert.equal(accepted?.hours.length, 1);
    assert.equal(validateDisplayedAir(reading, "delhi", now), null);
  }
});
