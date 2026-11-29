"use client";
import { useState } from "react";
import { FlaskConical, Footprints, TramFront } from "lucide-react";
import {
  category,
  makePlan,
  type AirData,
  type City,
  type Profile,
} from "../lib/air";
import { CalmLandscape } from "./aircare-ui";

const LEVELS = [42, 88, 168, 260, 340] as const;

export function SmogSimulator({
  city,
  profile,
  onPreview,
}: {
  city: City;
  profile: Profile;
  onPreview: (aqi: number) => void;
}) {
  const [step, setStep] = useState(2);
  const aqi = LEVELS[step];
  const band = category(aqi);
  // This illustration has no weather forecast or sensor measurements.
  const sample: AirData = {
    city,
    aqi,
    source: "demo",
    pm25: null,
    pm10: null,
    time: 0,
    fetchedAt: 0,
    hours: [],
  };
  const plan = makePlan(sample, profile, 0);
  return (
    <section
      className={`smog-simulator panel ${band.tone}`}
      aria-labelledby="simulator-title"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <FlaskConical size={17} />
            INTERACTIVE · FICTIONAL DATA
          </span>
          <h2 id="simulator-title">Slide the smog. See your choices change.</h2>
          <p>
            Try five sample air-quality levels with your household preferences.
          </p>
        </div>
      </div>
      <div className="simulator-grid">
        <div>
          <div className="simulator-scene" aria-hidden="true">
            <CalmLandscape />
            <div className="simulator-haze" style={{ opacity: step * 0.14 }} />
            <div className="simulator-reading" key={aqi}>
              <small>SAMPLE · US AQI</small>
              <strong>{aqi}</strong>
              <span>{band.name}</span>
            </div>
          </div>
          <label htmlFor="smog-level" className="field-label">
            Sample pollution level
          </label>
          <input
            id="smog-level"
            type="range"
            min="0"
            max="4"
            step="1"
            value={step}
            aria-valuetext={`Fictional US AQI ${aqi}, ${band.name}`}
            onChange={(event) => setStep(Number(event.target.value))}
          />
          <div className="slider-labels">
            <span>Clearer · 42</span>
            <span>Severe · 340</span>
          </div>
          <p className="small-note">
            Use the slider or your keyboard’s arrow keys. This does not change
            your live reading.
          </p>
        </div>
        <div className="simulator-advice" aria-live="polite" aria-atomic="true">
          <p className="simulator-state">
            Sample US AQI {aqi} · {band.name}
          </p>
          {[
            { action: plan[0], Icon: Footprints },
            { action: plan[2], Icon: TramFront },
          ].map(({ action, Icon }) => (
            <article key={action.id}>
              <Icon size={21} />
              <div>
                <h3>{action.title}</h3>
                <p>{action.detail}</p>
              </div>
            </article>
          ))}
          <button className="button primary" onClick={() => onPreview(aqi)}>
            Open this sample plan
          </button>
        </div>
      </div>
      <p className="small-note">
        The haze is an illustration, not a visibility prediction. Sample AQI and
        your chosen preferences drive the advice.
      </p>
    </section>
  );
}
