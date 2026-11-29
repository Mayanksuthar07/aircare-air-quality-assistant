"use client";
import { useEffect, useState } from "react";
import { MapPin, RefreshCw, FlaskConical, Check } from "lucide-react";
import {
  CITIES,
  category,
  timeLabel,
  type AirData,
  type City,
  type Profile,
} from "../lib/air";
import { loadBrowserAir } from "../lib/air-client";
import { CitySelect } from "./aircare-ui";
import { SmogSimulator } from "./smog-simulator";
export function Explore({
  city,
  preview,
  onToday,
  profile,
}: {
  city: City;
  preview: (aqi: number) => void;
  onToday: () => void;
  profile: Profile;
}) {
  const [other, setOther] = useState<City>(
    city === "mumbai" ? "bengaluru" : "mumbai",
  );
  const [pair, setPair] = useState<AirData[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const effectiveOther =
    other === city ? (city === "mumbai" ? "bengaluru" : "mumbai") : other;
  useEffect(() => {
    let cancelled = false;
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 12000);
    setLoading(true);
    setError("");
    setPair(null);
    void Promise.all(
      [city, effectiveOther].map((id) => loadBrowserAir(id, abort.signal)),
    )
      .then((data) => {
        if (!cancelled && !abort.signal.aborted) setPair(data);
      })
      .catch((e) => {
        if (!cancelled)
          setError(
            e instanceof Error && !abort.signal.aborted
              ? e.message
              : "The comparison took too long. Please retry.",
          );
      })
      .finally(() => {
        clearTimeout(timeout);
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      abort.abort();
    };
  }, [city, effectiveOther, retry]);
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">A LITTLE CURIOSITY GOES A LONG WAY</span>
        <h1>Explore your air.</h1>
        <p>Compare two cities, or see how your plan changes with the air.</p>
      </div>
      <SmogSimulator
        city={city}
        profile={profile}
        onPreview={(aqi) => {
          preview(aqi);
          onToday();
        }}
      />
      <section className="panel comparison">
        <div className="section-heading">
          <div>
            <h2>Two cities. One clear comparison.</h2>
            <p>City-level US AQI model estimates. Always uses live data.</p>
          </div>
          <button
            className="round-button"
            aria-label="Refresh comparison"
            onClick={() => setRetry((v) => v + 1)}
            disabled={loading}
          >
            <RefreshCw size={18} className={loading ? "spin" : ""} />
          </button>
        </div>
        <div className="compare-grid">
          <div className="compare-city">
            <div className="compare-location">
              <MapPin size={19} />
              <strong>{CITIES[city].name}</strong>
              <span>Your city</span>
            </div>
            <CompareReading data={pair?.[0]} loading={loading} />
          </div>
          <div className="compare-city">
            <CitySelect
              city={effectiveOther}
              onChange={setOther}
              exclude={city}
              id="compare-city"
              label="Compare with another city"
            />
            <CompareReading data={pair?.[1]} loading={loading} />
          </div>
        </div>
        {error && (
          <p role="alert" className="error-text">
            {error} Use Refresh comparison to try again.
          </p>
        )}
        {pair && (
          <p className="comparison-result">
            <Check size={18} />
            {pair[0].aqi === pair[1].aqi
              ? "Both cities currently have the same estimated AQI."
              : `${CITIES[pair[0].aqi < pair[1].aqi ? city : effectiveOther].name} has a lower estimated AQI right now.`}{" "}
            A lower value does not guarantee safe air.
          </p>
        )}
        <p className="small-note">
          Local streets can differ. Use this as context, not a prediction of
          personal exposure.
        </p>
      </section>
      <section className="scenario-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">TRY IT WITHOUT GUESSING</span>
            <h2>What if the air changed?</h2>
            <p>Fictional examples help you explore the decisions.</p>
          </div>
          <FlaskConical size={25} />
        </div>
        <div className="scenario-grid">
          {[
            {
              value: 42,
              name: "A clearer day",
              note: "Explore a lower-pollution routine.",
              tone: "good",
            },
            {
              value: 168,
              name: "A smoggy day",
              note: "See what changes when air is unhealthy.",
              tone: "unhealthy",
            },
            {
              value: 340,
              name: "A high-pollution day",
              note: "Put extra care at the centre of your plan.",
              tone: "hazardous",
            },
          ].map((s) => (
            <button
              key={s.value}
              className={`scenario-card ${s.tone}`}
              onClick={() => {
                preview(s.value);
                onToday();
              }}
            >
              <span className="tag">SAMPLE · US AQI {s.value}</span>
              <h3>{s.name}</h3>
              <p>{s.note}</p>
              <span className="scenario-action">Try this scenario</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
function CompareReading({
  data,
  loading,
}: {
  data?: AirData;
  loading: boolean;
}) {
  return (
    <div
      className={
        data ? `compare-reading ${category(data.aqi).tone}` : "compare-reading"
      }
    >
      <strong>{data?.aqi ?? "—"}</strong>
      <span>
        {data ? category(data.aqi).name : loading ? "Checking…" : "Unavailable"}
      </span>
      <small>
        {data ? `${timeLabel(data.time, true)} IST · US EPA AQI` : "US EPA AQI"}
      </small>
    </div>
  );
}
