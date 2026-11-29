import test from "node:test";
import assert from "node:assert/strict";
import {
  approximateLocation,
  geocodingUrl,
  getDeviceLocation,
  locationError,
  parseLocations,
  searchLocations,
} from "../lib/location-search.ts";

test("worldwide search safely encodes qualifiers without changing its origin", () => {
  const url = new URL(geocodingUrl("Paris, France&countryCode=XX"));
  assert.equal(url.origin, "https://geocoding-api.open-meteo.com");
  assert.equal(url.searchParams.get("name"), "Paris, France&countryCode=XX");
  assert.equal(url.searchParams.has("countryCode"), false);
  assert.throws(() => geocodingUrl("a"));
  assert.throws(() => geocodingUrl("x".repeat(101)));
});
test("geocoding preserves region/country and drops unusable coordinates", () => {
  const locations = parseLocations({
    results: [
      {
        name: "Paris",
        admin1: "Île-de-France",
        country: "France",
        latitude: 48.85,
        longitude: 2.35,
        timezone: "Europe/Paris",
      },
      { name: "Invalid", latitude: 999, longitude: 2, timezone: "UTC" },
    ],
  });
  assert.equal(locations.length, 1);
  assert.equal(
    typeof locations[0] === "object" && locations[0].region,
    "Île-de-France, France",
  );
  assert.deepEqual(parseLocations({}), []);
  assert.throws(() => parseLocations({ results: "broken" }));
});
test("device coordinates are coarsened before being used", () => {
  const location = approximateLocation(28.613947, 77.209032, "Asia/Kolkata");
  assert.equal(typeof location === "object" && location.lat, 28.61);
  assert.equal(typeof location === "object" && location.lon, 77.21);
  assert.throws(() => approximateLocation(NaN, 77, "Asia/Kolkata"));
  assert.throws(() => approximateLocation(90.001, 77, "UTC"));
});
test("geolocation uses a single bounded low-accuracy request", async () => {
  const mock = {
    getCurrentPosition(
      success: PositionCallback,
      _error?: PositionErrorCallback | null,
      options?: PositionOptions,
    ) {
      assert.deepEqual(options, {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      });
      success({
        coords: { latitude: -33.868819, longitude: 151.209296 },
      } as GeolocationPosition);
    },
  };
  const location = await getDeviceLocation(mock, "Australia/Sydney");
  assert.equal(typeof location === "object" && location.name, "Near me");
  assert.equal(typeof location === "object" && location.lat, -33.87);
});
test("location denial, timeout and unsupported devices explain how to recover", async () => {
  await assert.rejects(
    getDeviceLocation(undefined, "UTC"),
    /Search for your city/,
  );
  for (const code of [1, 2, 3]) {
    const mock = {
      getCurrentPosition(
        _success: PositionCallback,
        error?: PositionErrorCallback | null,
      ) {
        error?.({ code } as GeolocationPositionError);
      },
    };
    await assert.rejects(
      getDeviceLocation(mock, "UTC"),
      (error: unknown) =>
        error instanceof Error && error.message === locationError(code),
    );
  }
});

test("stalled city search times out and superseded searches stay aborted", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (_url, options) =>
    new Promise((_resolve, reject) => {
      const signal = options?.signal;
      if (signal?.aborted) {
        reject(signal.reason);
        return;
      }
      signal?.addEventListener("abort", () => reject(signal.reason), {
        once: true,
      });
    });
  try {
    await assert.rejects(
      searchLocations("London", new AbortController().signal, 5),
      /took too long/,
    );
    const controller = new AbortController();
    const pending = searchLocations("Paris", controller.signal);
    controller.abort();
    await assert.rejects(
      pending,
      (error: unknown) => error instanceof Error && error.name === "AbortError",
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
