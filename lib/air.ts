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
  // Added city centers verified with Open-Meteo's official geocoding API.
  // https://geocoding-api.open-meteo.com/v1/search?name=Noida&countryCode=IN
  noida: { name: "Noida", region: "Uttar Pradesh", lat: 28.58, lon: 77.33 },
  gurugram: {
    name: "Gurugram",
    region: "Haryana",
    lat: 28.4601,
    lon: 77.02635,
  },
  ghaziabad: {
    name: "Ghaziabad",
    region: "Uttar Pradesh",
    lat: 28.66535,
    lon: 77.43915,
  },
  faridabad: {
    name: "Faridabad",
    region: "Haryana",
    lat: 28.41124,
    lon: 77.31316,
  },
  hyderabad: {
    name: "Hyderabad",
    region: "Telangana",
    lat: 17.38405,
    lon: 78.45636,
  },
  pune: { name: "Pune", region: "Maharashtra", lat: 18.51957, lon: 73.85535 },
  surat: { name: "Surat", region: "Gujarat", lat: 21.19594, lon: 72.83023 },
  indore: {
    name: "Indore",
    region: "Madhya Pradesh",
    lat: 22.71792,
    lon: 75.8333,
  },
  bhopal: {
    name: "Bhopal",
    region: "Madhya Pradesh",
    lat: 23.25469,
    lon: 77.40289,
  },
  chandigarh: {
    name: "Chandigarh",
    region: "Chandigarh",
    lat: 30.73629,
    lon: 76.7884,
  },
  amritsar: {
    name: "Amritsar",
    region: "Punjab",
    lat: 31.62234,
    lon: 74.87534,
  },
  ludhiana: {
    name: "Ludhiana",
    region: "Punjab",
    lat: 30.91204,
    lon: 75.85379,
  },
  patna: { name: "Patna", region: "Bihar", lat: 25.59408, lon: 85.13563 },
  varanasi: {
    name: "Varanasi",
    region: "Uttar Pradesh",
    lat: 25.31668,
    lon: 83.01041,
  },
  kanpur: {
    name: "Kanpur",
    region: "Uttar Pradesh",
    lat: 26.46523,
    lon: 80.34975,
  },
  agra: { name: "Agra", region: "Uttar Pradesh", lat: 27.18333, lon: 78.01667 },
  dehradun: {
    name: "Dehradun",
    region: "Uttarakhand",
    lat: 30.32443,
    lon: 78.03392,
  },
  ranchi: { name: "Ranchi", region: "Jharkhand", lat: 23.34316, lon: 85.3094 },
  bhubaneswar: {
    name: "Bhubaneswar",
    region: "Odisha",
    lat: 20.27241,
    lon: 85.83385,
  },
  guwahati: { name: "Guwahati", region: "Assam", lat: 26.1844, lon: 91.7458 },
  kochi: { name: "Kochi", region: "Kerala", lat: 9.93988, lon: 76.26022 },
  thiruvananthapuram: {
    name: "Thiruvananthapuram",
    region: "Kerala",
    lat: 8.4855,
    lon: 76.94924,
  },
  coimbatore: {
    name: "Coimbatore",
    region: "Tamil Nadu",
    lat: 11.00555,
    lon: 76.96612,
  },
  nagpur: {
    name: "Nagpur",
    region: "Maharashtra",
    lat: 21.14631,
    lon: 79.08491,
  },
  nashik: {
    name: "Nashik",
    region: "Maharashtra",
    lat: 19.99727,
    lon: 73.79096,
  },
  rajkot: { name: "Rajkot", region: "Gujarat", lat: 22.29161, lon: 70.79322 },
  udaipur: {
    name: "Udaipur",
    region: "Rajasthan",
    lat: 24.58584,
    lon: 73.71346,
  },
  jodhpur: {
    name: "Jodhpur",
    region: "Rajasthan",
    lat: 26.26841,
    lon: 73.00594,
  },
  visakhapatnam: {
    name: "Visakhapatnam",
    region: "Andhra Pradesh",
    lat: 17.68009,
    lon: 83.20161,
  },
} as const;
export type PresetCity = keyof typeof CITIES;
export type Location = {
  name: string;
  region: string;
  lat: number;
  lon: number;
  timezone: string;
};
export type City = PresetCity | Location;

export function cityInfo(city: City): Location {
  if (!isCity(city)) throw new Error("Choose a valid location.");
  return typeof city === "string"
    ? { ...CITIES[city], timezone: "Asia/Kolkata" }
    : city;
}

/** Coordinates and timezone identify a selection across JSON round-trips. */
export function cityKey(city: City): string {
  const place = cityInfo(city);
  return `${place.lat},${place.lon},${place.timezone}`;
}

export function cityQuery(city: City): string {
  if (typeof city === "string" && isCity(city))
    return new URLSearchParams({ city }).toString();
  const place = cityInfo(city);
  return new URLSearchParams({
    lat: String(place.lat),
    lon: String(place.lon),
    timezone: place.timezone,
  }).toString();
}

/** Only coordinate values are accepted; callers cannot choose provider URLs. */
export function parseCityQuery(params: URLSearchParams): City | null {
  if (params.has("city")) {
    const value = params.get("city");
    return params.getAll("city").length === 1 &&
      !params.has("lat") &&
      !params.has("lon") &&
      isCity(value)
      ? value
      : null;
  }
  const lat = params.get("lat");
  const lon = params.get("lon");
  const numeric = /^-?(?:\d+(?:\.\d+)?|\.\d+)$/;
  if (
    !lat ||
    !lon ||
    !numeric.test(lat) ||
    !numeric.test(lon) ||
    params.getAll("lat").length !== 1 ||
    params.getAll("lon").length !== 1 ||
    params.getAll("timezone").length > 1
  )
    return null;
  const place = {
    name: params.get("name") ?? "Selected area",
    region: params.get("region") ?? "",
    lat: Number(lat),
    lon: Number(lon),
    timezone: params.get("timezone") ?? "UTC",
  };
  return isCity(place) ? place : null;
}
export type Profile = {
  sensitive: boolean;
  budget: "free" | "moderate" | "flexible";
  commute: "transit" | "car" | "active" | "home";
  time: "any" | "morning" | "afternoon" | "evening";
  household: "adults" | "children" | "older" | "mixed";
  indoor: "general" | "smoke" | "cooking" | "dust";
  community: "neighbourhood" | "school" | "workplace";
};
export const HOUSEHOLDS = {
  adults: "Adults",
  children: "Family with children",
  older: "Older adults",
  mixed: "Children and older adults",
} as const;
export const COMMUNITIES = {
  neighbourhood: "Housing society / neighbourhood",
  school: "School community",
  workplace: "Workplace",
} as const;
export function needsExtraCare(profile: Profile) {
  return profile.sensitive || profile.household !== "adults";
}
export const DEFAULT_PROFILE: Profile = {
  sensitive: false,
  budget: "free",
  commute: "transit",
  time: "any",
  household: "adults",
  indoor: "general",
  community: "neighbourhood",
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
  instead?: string;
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
  if (typeof value === "string") return Object.hasOwn(CITIES, value);
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const place = value as Record<string, unknown>;
  const validText = (text: unknown, max: number, required = false) =>
    typeof text === "string" &&
    text.length <= max &&
    (!required || text.trim().length > 0) &&
    !/[\u0000-\u001f\u007f]/.test(text);
  if (
    !Object.keys(place).every((key) =>
      ["name", "region", "lat", "lon", "timezone"].includes(key),
    ) ||
    !validText(place.name, 120, true) ||
    !validText(place.region, 160) ||
    typeof place.lat !== "number" ||
    !Number.isFinite(place.lat) ||
    Math.abs(place.lat) > 90 ||
    typeof place.lon !== "number" ||
    !Number.isFinite(place.lon) ||
    Math.abs(place.lon) > 180 ||
    !validText(place.timezone, 100, true) ||
    !/^(?:UTC|GMT|[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)+)$/.test(
      place.timezone as string,
    )
  )
    return false;
  try {
    new Intl.DateTimeFormat("en", {
      timeZone: place.timezone as string,
    }).format(0);
    return true;
  } catch {
    return false;
  }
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
export function timeLabel(
  time: number,
  withDay = false,
  withSeconds = false,
  timezone = "Asia/Kolkata",
) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
    ...(withDay ? { weekday: "short" } : {}),
    ...(withSeconds ? { second: "2-digit" as const } : {}),
  }).format(new Date(time * 1000));
}
export function bestWindow(
  hours: Hour[],
  profile: Profile,
  now: number,
  timezone = "Asia/Kolkata",
) {
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    hourCycle: "h23",
  });
  return (
    hours
      .filter((h) => h.time >= now && h.time <= now + 86400 && validAQI(h.aqi))
      .filter((h) => {
        const n = Number(clock.format(new Date(h.time * 1000)));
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
  const extraCare = needsExtraCare(profile);
  const avoid = level >= 4 || (extraCare && level >= 3);
  const reduce = level >= 3 || (extraCare && level >= 2);
  const timezone = cityInfo(air.city).timezone;
  const best = bestWindow(air.hours, profile, now, timezone);
  const outdoor = avoid
    ? profile.household === "children" || profile.household === "mixed"
      ? "Move outdoor play indoors"
      : "Move your workout indoors"
    : reduce
      ? "Keep outdoor activity short and light"
      : "Choose a quieter route for your day";
  const actions: Action[] = [
    {
      id: "activity",
      kind: "activity",
      title: outdoor,
      instead: avoid
        ? "Outdoor exercise or active play in polluted air"
        : "Exercising beside busy traffic",
      tag: avoid ? "Priority" : "Your routine",
      detail: avoid
        ? "Postpone outdoor exercise. Choose gentle movement in a cleaner indoor space; minimize outdoor exertion."
        : reduce
          ? "Reduce prolonged or strenuous outdoor activity. Take breaks indoors and stop if you feel unwell."
          : "Avoid busy roads and idling vehicles. If you are unusually sensitive, scale back when you notice symptoms.",
      reason: `US AQI ${Math.round(air.aqi)} is ${category(air.aqi).name.toLowerCase()}${profile.sensitive ? "; extra care is enabled for your household" : ""}. ${best ? `Lowest forecast in your selected window: ${timeLabel(best.time, true, false, timezone)} (${timezone}), AQI ${Math.round(best.aqi)}. Lower does not necessarily mean safe.` : "No suitable forecast hour is available. Recheck before leaving."}`,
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
      instead:
        profile.indoor === "cooking"
          ? "Letting cooking fumes spread through the home"
          : profile.indoor === "dust"
            ? "Dry sweeping that stirs settled dust"
            : "Adding indoor smoke with incense or candles",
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
      instead:
        profile.commute === "home"
          ? "Several separate errands or delivery trips"
          : profile.commute === "car"
            ? "Separate car trips and an idling engine"
            : profile.commute === "active" && reduce
              ? "A strenuous walk or cycle in polluted air"
              : profile.commute === "active"
                ? "A short solo car trip"
                : "A separate car journey with a long roadside wait",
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
      title:
        profile.community === "school"
          ? "Make school pickup an idle-free zone"
          : profile.community === "workplace"
            ? "Coordinate a shared commute"
            : "Make clean air a shared habit",
      tag: COMMUNITIES[profile.community],
      instead:
        profile.community === "workplace"
          ? "Everyone driving separately when sharing is practical"
          : "Engines running while people wait nearby",
      detail:
        profile.community === "school"
          ? "Ask the school to organize an engine-off pickup area and shorter outdoor waits. Coordinate shared rides where practical, and follow the school’s official activity guidance."
          : profile.community === "workplace"
            ? "Suggest opt-in carpools or shared transport and flexible arrival times where practical. Keep pickup points away from idling vehicles."
            : "Suggest a no-idling pickup zone, avoid burning waste, and share official local air-quality advisories with your housing society.",
      reason:
        "Personal routines help most when the surrounding community also reduces pollution sources.",
      impact:
        profile.community === "workplace"
          ? "A shared commute can replace separate vehicle journeys. Actual emissions depend on occupancy, fuel and distance; it does not guarantee an immediate citywide AQI change."
          : "A no-idling pickup area reduces exhaust released beside waiting families. Avoiding waste burning prevents smoke at its source; neither action guarantees an immediate citywide AQI change.",
    },
  ];
  return actions.map((action) => {
    if (action.kind === "activity") {
      action.reason += ` ${HOUSEHOLDS[profile.household]}${extraCare ? " receive extra-care guidance" : " selected"}.`;
    }
    if (action.kind === "home") {
      if (profile.indoor === "cooking") {
        action.detail +=
          " For cooking fumes, use an extractor that vents outdoors when available, and keep required appliance ventilation clear.";
        action.impact =
          "Capturing cooking pollution near its source can limit what spreads through the home. Filtration does not replace required ventilation or remove every gas.";
      } else if (profile.indoor === "dust") {
        action.detail +=
          " Use a damp cloth or mop instead of dry sweeping; clean gently without making surfaces excessively wet.";
        action.impact =
          "Damp cleaning captures settled dust instead of stirring it back into the air. It does not measure or guarantee cleaner indoor air.";
      } else if (profile.indoor === "smoke") {
        action.detail +=
          " Choose a smoke-free ritual instead of burning incense or scented candles; fragrance does not clean the air.";
        action.impact =
          "Avoiding indoor burning prevents new combustion particles at their source. A smoke-free alternative adds no burning-related particles.";
      }
    }
    return action;
  });
}
export function validateProfile(value: unknown): Profile | null {
  if (!value || typeof value !== "object") return null;
  const p = value as Record<string, unknown>;
  if (
    typeof p.sensitive !== "boolean" ||
    !["free", "moderate", "flexible"].includes(p.budget as string) ||
    !["transit", "car", "active", "home"].includes(p.commute as string) ||
    !["any", "morning", "afternoon", "evening"].includes(p.time as string) ||
    (p.household !== undefined &&
      (typeof p.household !== "string" ||
        !Object.hasOwn(HOUSEHOLDS, p.household))) ||
    (p.indoor !== undefined &&
      !["general", "smoke", "cooking", "dust"].includes(p.indoor as string)) ||
    (p.community !== undefined &&
      (typeof p.community !== "string" ||
        !Object.hasOwn(COMMUNITIES, p.community)))
  )
    return null;
  return {
    sensitive: p.sensitive,
    budget: p.budget,
    commute: p.commute,
    time: p.time,
    household: p.household ?? DEFAULT_PROFILE.household,
    indoor: p.indoor ?? DEFAULT_PROFILE.indoor,
    community: p.community ?? DEFAULT_PROFILE.community,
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
export function profileForQuestion(
  question: string,
  profile: Profile,
): Profile {
  const asksActiveTravel = /cycl|bik|walk/i.test(question);
  const context = { ...profile };
  if (asksActiveTravel) context.commute = "active";
  if (/child|kid|school run/i.test(question)) context.household = "children";
  if (/grandparent|elder|older adult/i.test(question))
    context.household = "older";
  if (/school/i.test(question)) context.community = "school";
  if (/office|workplace|colleague/i.test(question))
    context.community = "workplace";
  if (/cook|kitchen/i.test(question)) context.indoor = "cooking";
  if (/dust|sweep/i.test(question)) context.indoor = "dust";
  if (/incense|candle|indoor smoke/i.test(question)) context.indoor = "smoke";
  if (/no.cost|free|cannot afford|can't afford/i.test(question))
    context.budget = "free";
  return context;
}
export function guidedReply(
  question: string,
  air: AirData,
  profile: Profile,
): string {
  if (isUrgentQuestion(question)) return URGENT_GUIDANCE;
  const context = profileForQuestion(question, profile);
  const plan = makePlan(air, context);
  if (/winter|smog|heater|heating|charcoal/i.test(question))
    return `${cityInfo(air.city).name} · ${air.source === "demo" ? "fictional sample" : "displayed estimate"} · US AQI ${air.aqi}\n\n${plan[0].title}. ${plan[0].detail}\n\nAt home: never use charcoal grills or gas ovens for heating. Preserve required ventilation and follow heater instructions. ${plan[1].detail}\n\nLower-emission choice: ${plan[2].detail}\nExpected effect: ${plan[2].impact}\n\nThis is rules-based guidance, not generated AI or a weather forecast.`;
  if (/family|child|kid|grandparent|elder|plan|routine/i.test(question))
    return `${cityInfo(air.city).name} · ${HOUSEHOLDS[context.household]} · US AQI ${air.aqi}${air.source === "demo" ? " (fictional sample)" : " (displayed estimate)"}\n\n${[plan[0], plan[1], plan[2]].map((p) => `${p.title}\n${p.detail}\nExpected effect: ${p.impact}`).join("\n\n")}\n\nThis is rules-based guidance, not generated AI or medical advice.`;
  const selected =
    /window|indoor|purif|home|budget|ventilat|plant|cook|kitchen|dust|sweep|incense|candle/i.test(
      question,
    )
      ? plan[1]
      : /commut|cycl|walk|car|travel|bus|metro/i.test(question)
        ? plan[2]
        : /society|community|school|neighbour|office|workplace|colleague/i.test(
              question,
            )
          ? plan[3]
          : plan[0];
  return `${selected.title}. ${selected.detail}\n\nWhy: ${selected.reason}\n\n${selected.impact}\n\nThis is a rules-based response using your current settings, not generated AI or medical advice.`;
}
