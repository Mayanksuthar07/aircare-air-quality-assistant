import assert from "node:assert/strict";
const base = process.argv[2] ?? "http://127.0.0.1:5173";
const payload = {
  question: "Can I cycle today?",
  city: "delhi",
  profile: {
    sensitive: true,
    budget: "free",
    commute: "active",
    time: "any",
    household: "children",
    indoor: "cooking",
    community: "school",
  },
  source: "demo",
  demoAQI: 340,
  useAI: false,
};
const send = (body, headers = {}) =>
  fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
assert.equal((await fetch(`${base}/`)).status, 200);
assert.equal((await fetch(`${base}/api/air?city=__proto__`)).status, 400);
const redirect = await fetch(`${base}/api/air?city=delhi`, {
  redirect: "manual",
});
assert.equal(redirect.status, 307);
const target = new URL(redirect.headers.get("location"));
assert.equal(target.origin, "https://air-quality-api.open-meteo.com");
assert.equal(target.pathname, "/v1/air-quality");
const liveResponse = await fetch(target);
assert.equal(
  liveResponse.status,
  200,
  "Live provider must be available for this smoke check",
);
const live = (await liveResponse.json()).current;
assert.ok(Number.isFinite(live.us_aqi) && live.us_aqi >= 0);
assert.ok(
  Math.abs(Date.now() / 1000 - live.time) <= 7200,
  "Live reading must be fresh",
);
assert.equal((await fetch(`${base}/api/weather?city=__proto__`)).status, 400);
const weatherRedirect = await fetch(`${base}/api/weather?city=delhi`, {
  redirect: "manual",
});
assert.equal(weatherRedirect.status, 307);
const weatherTarget = new URL(weatherRedirect.headers.get("location"));
assert.equal(weatherTarget.origin, "https://api.open-meteo.com");
assert.equal(weatherTarget.pathname, "/v1/forecast");
const weatherResponse = await fetch(weatherTarget);
assert.equal(
  weatherResponse.status,
  200,
  "Weather provider must be available for this smoke check",
);
const weatherNow = (await weatherResponse.json()).current;
assert.ok(Number.isFinite(weatherNow.temperature_2m));
assert.ok(Number.isInteger(weatherNow.weather_code));
assert.ok(
  weatherNow.time >= Date.now() / 1000 - 7200 &&
    weatherNow.time <= Date.now() / 1000 + 300,
);
// A searched city outside the presets must reach both official providers.
for (const endpoint of ["air", "weather"]) {
  const dynamic = await fetch(
    `${base}/api/${endpoint}?lat=51.5085&lon=-0.12574&timezone=Europe%2FLondon`,
    { redirect: "manual" },
  );
  assert.equal(dynamic.status, 307);
  const provider = new URL(dynamic.headers.get("location"));
  assert.equal(provider.searchParams.get("latitude"), "51.5085");
  assert.equal(provider.searchParams.get("longitude"), "-0.12574");
  assert.equal(provider.searchParams.get("timezone"), "Europe/London");
  assert.equal(
    (await fetch(`${base}/api/${endpoint}?lat=91&lon=0`)).status,
    400,
  );
  assert.equal(
    (await fetch(`${base}/api/${endpoint}?lat=0&lon=NaN`)).status,
    400,
  );
}
const config = await (await fetch(`${base}/api/chat`)).json();
assert.equal(typeof config.aiAvailable, "boolean");
const response = await send(payload);
assert.equal(response.status, 200);
const answer = await response.json();
assert.equal(answer.mode, "guided");
assert.match(answer.answer, /postponing/);
assert.equal(
  (await send({ ...payload, question: "x".repeat(1001) })).status,
  400,
);
assert.equal(
  (
    await send({
      ...payload,
      profile: { ...payload.profile, budget: "anything" },
    })
  ).status,
  400,
);
assert.equal((await send({ ...payload, demoAQI: null })).status, 400);
assert.equal(
  (await send(payload, { Origin: "https://untrusted.example" })).status,
  403,
);
assert.equal(
  (await send({ ...payload, question: "x".repeat(9000) })).status,
  413,
);
const emergency = await send({
  ...payload,
  source: "live",
  question: "I have chest pain",
});
assert.equal((await emergency.json()).mode, "safety");
const reading = {
  city: "delhi",
  source: "live",
  aqi: live.us_aqi,
  time: live.time,
  pm25: live.pm2_5,
  pm10: live.pm10,
  hours: [],
};
const contextual = await send({
  ...payload,
  source: "live",
  reading,
  question: "Help my school community",
});
assert.equal(contextual.status, 200);
const contextualAnswer = await contextual.json();
assert.equal(contextualAnswer.mode, "guided");
assert.match(contextualAnswer.answer, /school pickup/);
const stale = await send({
  ...payload,
  source: "live",
  reading: { ...reading, time: Date.now() / 1000 - 8000 },
});
assert.equal(stale.status, 400);
assert.equal(
  (await send(payload)).status,
  429,
  "The ninth same-minute request must be rate limited",
);
console.log(
  "HTTP contract, validation, and safety checks passed. AI configured:",
  config.aiAvailable,
);
