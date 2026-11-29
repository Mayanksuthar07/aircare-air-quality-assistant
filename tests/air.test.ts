import test from "node:test";
import assert from "node:assert/strict";
import {
  category,
  CITIES,
  isUrgentQuestion,
  validAQI,
  bestWindow,
  makePlan,
  demoAir,
  DEFAULT_PROFILE,
  validateProfile,
  isCity,
  guidedReply,
} from "../lib/air.ts";
import { parseAir, airProviderUrl } from "../lib/air-data.ts";
const now = Date.parse("2026-11-29T00:00:00Z") / 1000;
const at = (s: string) => Date.parse(s) / 1000;
for (const [aqi, level] of [
  [0, 0],
  [50, 0],
  [51, 1],
  [100, 1],
  [101, 2],
  [150, 2],
  [151, 3],
  [200, 3],
  [201, 4],
  [300, 4],
  [301, 5],
  [501, 5],
]) {
  test(`US AQI ${aqi} maps to category ${level}`, () =>
    assert.equal(category(aqi).level, level));
}
test("missing, negative, infinite and text readings never become good air", () => {
  for (const value of [null, undefined, -1, NaN, Infinity, "50", 1001])
    assert.equal(validAQI(value), false);
  assert.throws(() => category(NaN), RangeError);
});
test("forecast excludes past, night and beyond-24-hour times", () => {
  const hours = [
    { time: now - 1, aqi: 0 },
    { time: now + 100, aqi: 1 },
    { time: now + 90000, aqi: 2 },
    { time: at("2026-11-29T02:30:00Z"), aqi: 90 },
    { time: at("2026-11-29T08:30:00Z"), aqi: 70 },
  ];
  assert.equal(bestWindow(hours, DEFAULT_PROFILE, now)?.aqi, 70);
  assert.equal(
    bestWindow(hours, { ...DEFAULT_PROFILE, time: "morning" }, now)?.aqi,
    90,
  );
  assert.equal(bestWindow([], DEFAULT_PROFILE, now), null);
});
test("sensitive households get stricter advice at the same AQI", () => {
  const air = demoAir("delhi", 120, now);
  assert.match(makePlan(air, DEFAULT_PROFILE, now)[0].title, /quieter/);
  assert.match(
    makePlan(air, { ...DEFAULT_PROFILE, sensitive: true }, now)[0].title,
    /short and light/,
  );
});
test("hazardous air never promotes strenuous walking or cycling", () => {
  const plan = makePlan(
    demoAir("delhi", 340, now),
    { ...DEFAULT_PROFILE, commute: "active" },
    now,
  );
  assert.match(plan[0].title, /indoors/);
  assert.match(plan[2].detail, /postponing/);
});
test("no-cost budget does not require a purifier", () => {
  const plan = makePlan(demoAir("delhi", 170, now), DEFAULT_PROFILE, now);
  assert.match(plan[1].detail, /Damp-wipe/);
  assert.doesNotMatch(plan[1].detail, /run a correctly sized/);
});
test("filtration option appears for a flexible budget", () =>
  assert.match(
    makePlan(
      demoAir("delhi", 170, now),
      { ...DEFAULT_PROFILE, budget: "flexible" },
      now,
    )[1].detail,
    /HEPA/,
  ));
test("demo values remain explicitly fictional and do not fabricate pollutants", () => {
  const data = demoAir("mumbai", 42, now);
  assert.equal(data.source, "demo");
  assert.equal(data.pm25, null);
  assert.equal(data.hours.length, 24);
});
test("API accepts only supported city names and profile enums", () => {
  assert.equal(isCity("__proto__"), false);
  assert.equal(isCity("https://evil.test"), false);
  assert.equal(isCity("delhi"), true);
  assert.equal(
    validateProfile({ ...DEFAULT_PROFILE, budget: "unlimited" }),
    null,
  );
  assert.equal(validateProfile({ ...DEFAULT_PROFILE, sensitive: "yes" }), null);
  assert.deepEqual(validateProfile(DEFAULT_PROFILE), DEFAULT_PROFILE);
});
test("upstream parser rejects stale, null and malformed current data", () => {
  for (const current of [
    { time: now, us_aqi: null },
    { time: now - 8000, us_aqi: 30 },
    { time: "tomorrow", us_aqi: 30 },
  ])
    assert.throws(() => parseAir({ current }, "delhi", now));
});
test("partial forecast omits nulls without treating them as zero", () => {
  const result = parseAir(
    {
      current: { time: now, us_aqi: 88, pm2_5: 0, pm10: null },
      hourly: {
        time: [now + 3600, now + 7200, now + 10800],
        us_aqi: [null, 50, NaN],
      },
    },
    "delhi",
    now,
  );
  assert.equal(result.hours.length, 1);
  assert.equal(result.hours[0].aqi, 50);
  assert.equal(result.pm25, 0);
  assert.equal(result.pm10, null);
});
test("guided answers route by user intent and disclose their mode", () => {
  const answer = guidedReply(
    "How can I improve indoor air?",
    demoAir("delhi", 170, now),
    DEFAULT_PROFILE,
  );
  assert.match(answer, /cleaner-air room/);
  assert.match(answer, /rules-based/);
});
test("urgent symptoms bypass ordinary advice", () =>
  assert.match(
    guidedReply(
      "I have chest pain",
      demoAir("delhi", 42, now),
      DEFAULT_PROFILE,
    ),
    /urgent medical help/,
  ));

test("air-data redirects use only the fixed provider and allowlisted coordinates", () => {
  for (const [city, location] of Object.entries(CITIES)) {
    const url = new URL(airProviderUrl(city as keyof typeof CITIES));
    assert.equal(url.origin, "https://air-quality-api.open-meteo.com");
    assert.equal(url.pathname, "/v1/air-quality");
    assert.equal(url.searchParams.get("latitude"), String(location.lat));
    assert.equal(url.searchParams.get("longitude"), String(location.lon));
    assert.equal(url.searchParams.get("timeformat"), "unixtime");
  }
});
test("urgent questions can be recognized before attempting a provider request", () => {
  assert.equal(isUrgentQuestion("I have chest pain"), true);
  assert.equal(isUrgentQuestion("I cannot breathe"), true);
  assert.equal(isUrgentQuestion("Can I cycle today?"), false);
});
