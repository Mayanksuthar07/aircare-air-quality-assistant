import type { CSSProperties } from "react";

export type AtmosphereCondition =
  | "clear"
  | "cloudy"
  | "fog"
  | "rain"
  | "snow"
  | "storm"
  | "unknown";

/** Decorative weather only: the condition must come from weather, never AQI. */
export function WeatherAtmosphere({
  condition,
}: {
  condition: AtmosphereCondition;
}) {
  const wet = condition === "rain" || condition === "storm";
  const cloudCount =
    condition === "cloudy" ? 5 : wet ? 3 : condition === "snow" ? 2 : 0;
  const particles =
    condition === "clear" ? 12 : wet || condition === "snow" ? 14 : 0;

  return (
    <div
      className="weather-atmosphere"
      data-condition={condition}
      aria-hidden="true"
    >
      {condition !== "unknown" && <div className="weather-atmosphere__glow" />}
      {condition === "clear" && (
        <>
          <div className="weather-atmosphere__rays" />
          <div className="weather-atmosphere__celestial" />
        </>
      )}
      {Array.from({ length: cloudCount }, (_, index) => (
        <i
          className="weather-atmosphere__cloud"
          key={`cloud-${index}`}
          style={
            {
              "--cloud-top": `${3 + index * 15}vh`,
              "--cloud-left": `${-20 + ((index * 39) % 80)}vw`,
              "--weather-delay": `${index * -6}s`,
              "--cloud-duration": `${22 + index * 3}s`,
            } as CSSProperties
          }
        />
      ))}
      {condition === "fog" &&
        Array.from({ length: 5 }, (_, index) => (
          <i
            className="weather-atmosphere__mist"
            key={`mist-${index}`}
            style={
              {
                "--mist-top": `${5 + index * 19}vh`,
                "--weather-delay": `${index * -4}s`,
              } as CSSProperties
            }
          />
        ))}
      {Array.from({ length: particles }, (_, index) => (
        <i
          className="weather-atmosphere__particle"
          key={`particle-${index}`}
          style={
            {
              "--particle-x": `${3 + ((index * 37) % 96)}%`,
              "--particle-y": `${8 + ((index * 29) % 75)}%`,
              "--weather-delay": `${index * -1.3}s`,
              "--rain-duration": `${1.8 + (index % 5) * 0.26}s`,
              "--snow-duration": `${11 + (index % 5) * 2}s`,
              "--particle-size": `${3 + (index % 3)}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
