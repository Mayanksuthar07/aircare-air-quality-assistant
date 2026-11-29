import {
  category,
  cityInfo,
  bestWindow,
  timeLabel,
  needsExtraCare,
  type AirData,
  type Profile,
} from "./air.ts";

export function winterRoutine(
  air: AirData,
  profile: Profile,
  now = Date.now() / 1000,
) {
  const level = category(air.aqi).level;
  const extraCare = needsExtraCare(profile);
  const high = level >= 4 || (extraCare && level >= 3);
  const best = bestWindow(air.hours, profile, now, cityInfo(air.city).timezone);
  return [
    {
      phase: "Before the day starts",
      title: high ? "Move active plans indoors" : "Check before school or work",
      detail: high
        ? "Postpone outdoor exercise. Choose a cleaner indoor space and keep exertion low when air is severe."
        : `Recheck the forecast before leaving.${extraCare ? " Give children, older adults and sensitive family members extra care." : " Keep your routine flexible if pollution rises."}`,
    },
    {
      phase: "For essential trips",
      title:
        profile.commute === "home"
          ? "Bundle the errands"
          : "Spend less time beside traffic",
      detail: `${profile.commute === "home" ? "Combine essential trips and deliveries when practical." : "Plan shorter roadside waits; consider shared transport when practical."} ${best ? `Your lowest forecast window is ${timeLabel(best.time, true, false, cityInfo(air.city).timezone)} ${cityInfo(air.city).timezone} (AQI ${best.aqi}); it may still be unhealthy.` : "No suitable forecast window is available; check local advisories."}`,
    },
    {
      phase: "Back at home",
      title: "Keep warmth without extra smoke",
      detail:
        "Never use charcoal grills or a gas oven to heat a room. Follow heater instructions, keep required ventilation clear, and check carbon monoxide alarms. Avoid indoor smoke and incense.",
    },
  ];
}
