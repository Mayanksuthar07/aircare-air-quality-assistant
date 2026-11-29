import assert from "node:assert/strict";
const base = process.argv[2] ?? "http://127.0.0.1:4710";
const config = await (await fetch(`${base}/api/chat`)).json();
assert.equal(config.aiAvailable, true, "Configure both Gemini settings first");
const response = await fetch(`${base}/api/air?city=delhi`);
assert.equal(response.status, 200);
const raw = await response.json();
const now = Date.now() / 1000;
const reading = {
  city: "delhi",
  source: "live",
  aqi: raw.current.us_aqi,
  time: raw.current.time,
  pm25: raw.current.pm2_5,
  pm10: raw.current.pm10,
  hours: raw.hourly.time.flatMap((time, i) =>
    time >= now && time <= now + 86400 && Number.isFinite(raw.hourly.us_aqi[i])
      ? [{ time, aqi: raw.hourly.us_aqi[i] }]
      : [],
  ),
};
const result = await fetch(`${base}/api/chat`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    city: "delhi",
    source: "live",
    reading,
    useAI: true,
    profile: {
      sensitive: true,
      budget: "free",
      commute: "active",
      time: "any",
    },
    question:
      "Give my family two practical steps for today and explain exposure versus emissions.",
  }),
});
assert.equal(result.status, 200);
const body = await result.json();
assert.equal(
  body.mode,
  "ai",
  "The provider must generate an answer; a fallback does not pass",
);
assert.ok(typeof body.answer === "string" && body.answer.length > 20);
console.log("Live Gemini generation verified with current air context.");
console.log(body.answer);
