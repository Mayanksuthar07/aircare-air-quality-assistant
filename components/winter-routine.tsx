import { Snowflake, Sunrise, Route, House, ChevronDown } from "lucide-react";
import { SOURCES, type AirData, type Profile } from "../lib/air";
import { winterRoutine } from "../lib/routines";

export function WinterRoutine({
  air,
  profile,
}: {
  air: AirData;
  profile: Profile;
}) {
  const icons = [Sunrise, Route, House];
  return (
    <details className="winter-routine">
      <summary>
        <span className="winter-icon">
          <Snowflake size={24} />
        </span>
        <span>
          <strong>Your winter-smog routine</strong>
          <small>Before leaving, on the move, and back at home.</small>
        </span>
        <ChevronDown size={20} />
      </summary>
      <div className="winter-content">
        <p>
          For cold, smoggy days: adapt these steps to your household and follow
          local advisories. This is not a weather forecast.
        </p>
        <div className="routine-grid">
          {winterRoutine(air, profile).map((step, i) => {
            const Icon = icons[i];
            return (
              <article key={step.phase}>
                <Icon size={23} />
                <span>{step.phase}</span>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </article>
            );
          })}
        </div>
        <p className="routine-sources">
          Based on{" "}
          <a href={SOURCES.winter} target="_blank" rel="noreferrer">
            EPA winter indoor-air guidance
          </a>{" "}
          and{" "}
          <a href={SOURCES.activity} target="_blank" rel="noreferrer">
            AirNow activity guidance
          </a>
          .
        </p>
      </div>
    </details>
  );
}
