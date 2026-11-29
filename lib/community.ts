import {
  cityInfo,
  COMMUNITIES,
  category,
  makePlan,
  timeLabel,
  type AirData,
  type Profile,
} from "./air.ts";

/** A draft for the user to copy; no household or health details are included. */
export function communityNote(air: AirData, profile: Profile) {
  const action = makePlan(air, profile).find(
    (item) => item.kind === "community",
  )!;
  return `AirCare · ${COMMUNITIES[profile.community]}\n${cityInfo(air.city).name} · ${air.source === "demo" ? "FICTIONAL SAMPLE — not current conditions" : "Open-Meteo / CAMS model estimate"}\nUS EPA AQI ${air.aqi} (${category(air.aqi).name}) · valid ${timeLabel(air.time, true, false, cityInfo(air.city).timezone)} ${cityInfo(air.city).timezone}\n\nOne action we can take together: ${action.title}.\n${action.detail}\n\nWhy it helps: ${action.impact}\n\nCheck current local official advisories before acting. This is a proposed community action, not an official advisory. US AQI is different from India’s CPCB AQI.`;
}
