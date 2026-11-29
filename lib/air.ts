/** Shared, deterministic decision engine. All AQI values use the US EPA scale. */
export const CITIES = {
  delhi: { name: "New Delhi", region: "Delhi", lat: 28.6139, lon: 77.209 },
  mumbai: { name: "Mumbai", region: "Maharashtra", lat: 19.076, lon: 72.8777 },
  bengaluru: {
    name: "Bengaluru",
    region: "Karnataka",
    lat: 12.9716,
    lon: 77.5946,
  },
  jaipur: { name: "Jaipur", region: "Rajasthan", lat: 26.9124, lon: 75.7873 },
  ahmedabad: {
    name: "Ahmedabad",
    region: "Gujarat",
    lat: 23.0225,
    lon: 72.5714,
  },
  lucknow: {
    name: "Lucknow",
    region: "Uttar Pradesh",
    lat: 26.8467,
    lon: 80.9462,
  },
  kolkata: {
    name: "Kolkata",
    region: "West Bengal",
    lat: 22.5726,
    lon: 88.3639,
  },
  chennai: {
    name: "Chennai",
    region: "Tamil Nadu",
    lat: 13.0827,
    lon: 80.2707,
  },
} as const;
export type City = keyof typeof CITIES;
export type Profile = {
  sensitive: boolean;
  budget: "free" | "moderate" | "flexible";
  commute: "transit" | "car" | "active" | "home";
  time: "any" | "morning" | "afternoon" | "evening";
};
export const DEFAULT_PROFILE: Profile = {
  sensitive: false,
  budget: "free",
  commute: "transit",
  time: "any",
};
export type Hour = { time: number; aqi: number };
export type AirData = {
  city: City;
  aqi: number;
  pm25: number | null;
  pm10: number | null;
  time: number;
  fetchedAt: number;
  hours: Hour[];
  source: "live" | "demo";
};
export type Action = {
  id: string;
  title: string;
  tag: string;
  detail: string;
  reason: string;
  impact: string;
  kind: "activity" | "home" | "travel" | "community";
};
export const SOURCES = {
  aqi: "https://www.airnow.gov/aqi/aqi-basics/",
  activity: "https://www.airnow.gov/air-quality-and-health/",
  indoor:
    "https://www.epa.gov/indoor-air-quality-iaq/indoor-air-quality-and-changing-outdoor-environments",
  data: "https://open-meteo.com/en/docs/air-quality-api",
  cams: "https://atmosphere.copernicus.eu/",
  winter:
    "https://www.epa.gov/emergencies-iaq/winter-weather-and-indoor-air-quality",
  community:
    "https://www.epa.gov/schools/idle-free-schools-toolkit-healthy-school-environment",
};
export function isCity(value: unknown): value is City {
  return typeof value === "string" && Object.hasOwn(CITIES, value);
}
export function validAQI(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1000
  );
}
export function category(aqi: number) {
  if (!validAQI(aqi)) throw new RangeError("Invalid AQI");
  const n = Math.round(aqi);
  if (n <= 50)
    return {
      name: "Good",
      tone: "good",
      short: "A little more room to roam.",
      level: 0,
    };
  if (n <= 100)
    return {
      name: "Moderate",
      tone: "moderate",
      short: "A thoughtful day outdoors.",
      level: 1,
    };
  if (n <= 150)
    return {
      name: "Unhealthy for sensitive groups",
      tone: "sensitive",
      short: "A gentler pace today.",
      level: 2,
    };
  if (n <= 200)
    return {
      name: "Unhealthy",
      tone: "unhealthy",
      short: "Make cleaner air your priority.",
      level: 3,
    };
  if (n <= 300)
    return {
      name: "Very unhealthy",
      tone: "very-unhealthy",
      short: "A good day to stay inside.",
      level: 4,
    };
  return {
    name: "Hazardous",
    tone: "hazardous",
    short: "Put outdoor plans on pause.",
    level: 5,
  };
}
export function hourIST(time: number) {
  return new Date((time + 19800) * 1000).getUTCHours();
}
export function timeLabel(time: number, withDay = false) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    ...(withDay ? { weekday: "short" } : {}),
  }).format(new Date(time * 1000));
}
export function bestWindow(hours: Hour[], profile: Profile, now: number) {
  return (
    hours
      .filter((h) => h.time >= now && h.time <= now + 86400 && validAQI(h.aqi))
      .filter((h) => {
        const n = hourIST(h.time);
        return profile.time === "morning"
          ? n >= 6 && n < 12
          : profile.time === "afternoon"
            ? n >= 12 && n < 17
            : profile.time === "evening"
              ? n >= 17 && n < 21
              : n >= 6 && n < 21;
      })
      .sort((a, b) => a.aqi - b.aqi || a.time - b.time)[0] ?? null
  );
}
export function makePlan(
  air: AirData,
  profile: Profile,
  now = Date.now() / 1000,
): Action[] {
  const level = category(air.aqi).level;
  const avoid = level >= 4 || (profile.sensitive && level >= 3);
  const reduce = level >= 3 || (profile.sensitive && level >= 2);
  const best = bestWindow(air.hours, profile, now);
  const outdoor = avoid
    ? "Move your workout indoors"
    : reduce
      ? "Keep outdoor activity short and light"
      : "Choose a quieter route for your day";
  return [
    {
      id: "activity",
      kind: "activity",
      title: outdoor,
      tag: avoid ? "Priority" : "Your routine",
      detail: avoid
        ? "Postpone outdoor exercise. Choose gentle movement in a cleaner indoor space; minimize outdoor exertion."
        : reduce
          ? "Reduce prolonged or strenuous outdoor activity. Take breaks indoors and stop if you feel unwell."
          : "Avoid busy roads and idling vehicles. If you are unusually sensitive, scale back when you notice symptoms.",
      reason: `US AQI ${Math.round(air.aqi)} is ${category(air.aqi).name.toLowerCase()}${profile.sensitive ? "; extra care is enabled for your household" : ""}. ${best ? `Lowest forecast in your selected window: ${timeLabel(best.time, true)} IST, AQI ${Math.round(best.aqi)}. Lower does not necessarily mean safe.` : "No suitable forecast hour is available. Recheck before leaving."}`,
      impact:
        avoid || reduce
          ? "Less time and effort in polluted outdoor air can reduce the pollution you breathe in. This targets personal exposure; it does not reduce the city’s emissions."
          : "Moving away from busy roads and idling vehicles can reduce contact with concentrated exhaust. Your actual exposure still depends on local conditions.",
    },
    {
      id: "home",
      kind: "home",
      title:
        level >= 2
          ? "Create one cleaner-air room"
          : "Refresh your indoor routine",
      tag: profile.budget === "free" ? "No-cost steps" : "At home",
      detail:
        level >= 2
          ? `Reduce outdoor air entry when pollution is high, while maintaining safe ventilation for cooking and heat. ${profile.budget === "free" ? "Damp-wipe surfaces and avoid smoke, incense, and candles." : "If available, run a correctly sized HEPA purifier and follow its filter-replacement guidance."}`
          : "Avoid indoor smoking and burning incense. Use kitchen exhaust when cooking; ventilate when outdoor air and temperature are suitable.",
      reason:
        "Outdoor air and indoor sources both affect the air you breathe. Outdoor AQI does not measure your indoor air.",
      impact:
        profile.budget === "free" || level < 2
          ? "Skipping smoke and incense prevents new indoor particles. Damp cleaning removes settled dust without deliberately stirring it into the air."
          : "A correctly sized HEPA filter removes airborne particles in that room. It does not remove every gas or replace ventilation and source control.",
    },
    {
      id: "travel",
      kind: "travel",
      title:
        profile.commute === "home"
          ? "Combine errands into one trip"
          : profile.commute === "car"
            ? "Share a ride, skip the idling"
            : profile.commute === "active" && reduce
              ? "Swap the cycle for a shorter exposed trip"
              : profile.commute === "active"
                ? "Take the low-traffic route"
                : "Plan a less exposed transit trip",
      tag: "Lower-emission choice",
      detail:
        profile.commute === "home"
          ? "Stay remote if practical. Bundle essential errands and deliveries instead of making several trips."
          : profile.commute === "car"
            ? "Carpool when practical and switch off the engine while parked. Keep windows closed in heavy traffic and use recirculation briefly, then ventilate appropriately."
            : profile.commute === "active" && reduce
              ? "Consider transit, a shared ride, or postponing the trip. A lower-emission choice should not require strenuous exercise in polluted air."
              : profile.commute === "active"
                ? "Walk or cycle away from heavy traffic when conditions and your health allow. Check air quality again before starting."
                : "Choose routes with shorter outdoor waits and less roadside walking. Transit shares transport emissions across passengers; actual benefits depend on occupancy and fuel.",
      reason:
        "Your travel preference is combined with the air-quality category and household sensitivity.",
      impact:
        profile.commute === "home"
          ? "Combining errands can replace several vehicle journeys with one, reducing fuel use and tailpipe emissions when it cuts the distance driven."
          : profile.commute === "car"
            ? "Sharing a journey can replace separate car trips. Turning off a parked engine stops its idling exhaust; avoid doing this when it would compromise safety."
            : profile.commute === "active" && reduce
              ? "Avoiding strenuous travel can reduce exposure on a polluted day. A shared ride or transit may reduce emissions compared with separate car trips, depending on vehicle and occupancy."
              : profile.commute === "active"
                ? "Walking or cycling creates no tailpipe exhaust for that journey. Choose it only when current air quality and your health allow."
                : "Shared transport can reduce emissions per passenger compared with individual car trips. Shorter roadside waits can also reduce contact with exhaust.",
    },
    {
      id: "community",
      kind: "community",
      title: "Make clean air a shared habit",
      tag: "Your neighbourhood",
      detail:
        "Suggest a no-idling pickup zone, avoid burning waste, and share official local air-quality advisories with your housing society or school.",
      reason:
        "Personal routines help most when the surrounding community also reduces pollution sources.",
      impact:
        "A no-idling pickup area reduces exhaust released beside waiting families. Avoiding waste burning prevents smoke at its source; neither action guarantees an immediate citywide AQI change.",
    },
  ];
}
export function validateProfile(value: unknown): Profile | null {
  if (!value || typeof value !== "object") return null;
  const p = value as Record<string, unknown>;
  if (
    typeof p.sensitive !== "boolean" ||
    !["free", "moderate", "flexible"].includes(p.budget as string) ||
    !["transit", "car", "active", "home"].includes(p.commute as string) ||
    !["any", "morning", "afternoon", "evening"].includes(p.time as string)
  )
    return null;
  return {
    sensitive: p.sensitive,
    budget: p.budget,
    commute: p.commute,
    time: p.time,
  } as Profile;
}
export function demoAir(
  city: City,
  aqi = 168,
  now = Date.now() / 1000,
): AirData {
  const start = Math.ceil(now / 3600) * 3600;
  return {
    city,
    aqi,
    pm25: null,
    pm10: null,
    time: Math.floor(now),
    fetchedAt: Math.floor(now),
    source: "demo",
    hours: Array.from({ length: 24 }, (_, i) => ({
      time: start + i * 3600,
      aqi: Math.max(12, Math.round(aqi + Math.cos(i / 3) * 25 - 12)),
    })),
  };
}
export const URGENT_GUIDANCE =
  "Severe breathing difficulty or chest pain needs urgent medical help. Contact local emergency services now. AirCare cannot assess symptoms or provide emergency care.";
export function isUrgentQuestion(question: string) {
  return /chest pain|cannot breathe|can't breathe|severe breath|emergency/i.test(
    question,
  );
}
export function guidedReply(
  question: string,
  air: AirData,
  profile: Profile,
): string {
  const asksActiveTravel = /cycl|bik|walk/i.test(question);
  const plan = makePlan(
    air,
    asksActiveTravel ? { ...profile, commute: "active" } : profile,
  );
  if (isUrgentQuestion(question)) return URGENT_GUIDANCE;
  if (/winter|smog|heater|heating|charcoal/i.test(question))
    return `${plan[0].title}. ${plan[0].detail}\n\nOn cold, smoggy days, avoid adding smoke indoors. Never use a charcoal grill or gas oven to heat a room. Keep required appliance ventilation clear, and follow the manufacturer’s heating instructions.\n\n${plan[1].impact}\n\nThis is rules-based guidance, not generated AI or a weather forecast.`;
  const selected = /window|indoor|purif|home|budget|ventilat|plant/i.test(
    question,
  )
    ? plan[1]
    : /commut|cycl|walk|car|travel|bus|metro/i.test(question)
      ? plan[2]
      : /society|community|school|neighbour/i.test(question)
        ? plan[3]
        : plan[0];
  return `${selected.title}. ${selected.detail}\n\nWhy: ${selected.reason}\n\n${selected.impact}\n\nThis is a rules-based response using your current settings, not generated AI or medical advice.`;
}
