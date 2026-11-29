"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  Sparkles,
  RefreshCw,
  MapPin,
  ShieldCheck,
  LayoutDashboard,
  ListChecks,
  SlidersHorizontal,
  CircleHelp,
  Pause,
  Play,
} from "lucide-react";
import { cityInfo, category, timeLabel } from "../lib/air";
import { useAirCare } from "../hooks/use-aircare";
import { Brand, Modal, Preferences } from "../components/aircare-ui";
import { Forecast } from "../components/forecast";
import { DailyPlan } from "../components/daily-plan";
import { Assistant } from "../components/assistant";
import { AirScene } from "../components/air-scene";
import { AirGuide } from "../components/air-guide";
import { CityPicker } from "../components/city-picker";
import { WeatherAtmosphere } from "../components/weather-atmosphere";
import { WeatherReadings } from "../components/weather-readings";

const TABS = [
  { id: "today", label: "Today", Icon: LayoutDashboard },
  { id: "plan", label: "My plan", Icon: ListChecks },
] as const;
type Tab = (typeof TABS)[number]["id"];
export default function Home() {
  const state = useAirCare();
  const {
    city,
    air,
    profile,
    loading,
    error,
    done,
    plan,
    hours,
    best,
    sample,
    contextVersion,
    weather,
    weatherLoading,
    weatherError,
  } = state;
  const [active, setActive] = useState<Tab>("today");
  const theme = weather?.isDay === true ? "day" : "night";
  const appearanceCondition =
    weather && weather.isDay !== null ? weather.condition : "unknown";
  const [guide, setGuide] = useState(false);
  const [motion, setMotion] = useState(true);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotion(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  const [preferences, setPreferences] = useState(false);
  const [assistant, setAssistant] = useState(false);
  const [assistantQuestion, setAssistantQuestion] = useState("");
  const [assistantSession, setAssistantSession] = useState(0);
  function openAssistant(question = "") {
    setAssistantQuestion(question);
    setAssistantSession((value) => value + 1);
    setAssistant(true);
  }
  const panel = useRef<HTMLDivElement>(null);
  const band = air ? category(air.aqi) : null;
  function navigate(id: Tab, focusPanel = false) {
    setActive(id);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (focusPanel)
      requestAnimationFrame(() =>
        panel.current?.focus({ preventScroll: true }),
      );
  }
  function tabKey(event: KeyboardEvent, index: number) {
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % TABS.length
        : event.key === "ArrowLeft"
          ? (index + TABS.length - 1) % TABS.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? TABS.length - 1
              : -1;
    if (next >= 0) {
      event.preventDefault();
      navigate(TABS[next].id);
      document.getElementById(`tab-${TABS[next].id}`)?.focus();
    }
  }
  return (
    <div
      className="site-shell"
      data-theme={theme}
      data-weather={appearanceCondition}
      data-motion={motion ? "on" : "off"}
    >
      <WeatherAtmosphere condition={appearanceCondition} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="header-inner">
          <button
            className="brand-button"
            onClick={() => navigate("today")}
            aria-label="AirCare home"
          >
            <Brand />
          </button>
          <nav className="tabs" role="tablist" aria-label="AirCare sections">
            {TABS.map(({ id, label, Icon }, index) => (
              <button
                key={id}
                id={`tab-${id}`}
                role="tab"
                aria-selected={active === id}
                aria-controls="view"
                tabIndex={active === id ? 0 : -1}
                onClick={() => navigate(id)}
                onKeyDown={(e) => tabKey(e, index)}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </nav>
          <div
            className="appearance-controls"
            role="group"
            aria-label="Appearance and assistant"
          >
            <button
              className="appearance-button"
              onClick={() => setMotion((value) => !value)}
              aria-label={motion ? "Pause animations" : "Resume animations"}
              title={motion ? "Pause animations" : "Resume animations"}
            >
              {motion ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              className="button primary header-ask"
              onClick={() => openAssistant()}
            >
              <Sparkles size={17} />
              <span>Ask AirCare</span>
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <div className="context-bar">
          <CityPicker city={city} onChange={(id) => void state.loadCity(id)} />
          <div className="context-actions">
            <button
              className="refresh-button"
              onClick={() => void state.refresh()}
              disabled={loading || weatherLoading}
            >
              <RefreshCw
                size={15}
                className={loading || weatherLoading ? "spin" : ""}
              />
              <span>{loading || weatherLoading ? "Checking…" : "Refresh"}</span>
            </button>
            <button
              className="round-button"
              aria-label="Open preferences"
              onClick={() => setPreferences(true)}
            >
              <SlidersHorizontal size={18} />
            </button>
          </div>
        </div>
        {error && (
          <div className="notice error-notice" role="alert">
            <CircleHelp size={19} />
            <p>{error}</p>
            <button onClick={() => void state.refresh()}>Retry</button>
          </div>
        )}
        <div
          id="view"
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          tabIndex={-1}
          ref={panel}
          className="view"
        >
          {active === "today" && (
            <>
              <section className="hero hero--immersive">
                <div className="hero-copy">
                  <span className="eyebrow">
                    YOUR CITY. YOUR FAMILY. YOUR NEXT STEP.
                  </span>
                  <h1>
                    Your air, <em>right now.</em>
                  </h1>
                  <p>
                    Current air and weather, with a practical plan for your
                    family.
                  </p>
                  <section
                    className={`air-now ${band?.tone ?? ""}`}
                    aria-label="Current air quality"
                    aria-busy={loading}
                  >
                    <div className="air-now__top">
                      <span>
                        <MapPin size={15} /> {cityInfo(city).name}
                      </span>
                      <span className="data-tag">
                        {air?.source === "demo"
                          ? "SAMPLE"
                          : air
                            ? "LATEST API"
                            : "CHECKING"}
                      </span>
                    </div>
                    <div className="air-now__reading">
                      <strong>
                        {air?.aqi ?? "—"}
                        <small>US AQI</small>
                      </strong>
                      <div>
                        <span className="air-now__condition">
                          {band?.name ??
                            (loading
                              ? "Checking your air…"
                              : "Data unavailable")}
                        </span>
                        <p>
                          {plan[0]?.title ?? "Choose a city to get started."}
                        </p>
                      </div>
                    </div>
                    <div
                      className="air-pollutants"
                      aria-label="Current pollutant estimates"
                    >
                      <span>
                        PM₂.₅{" "}
                        <strong>
                          {air?.pm25 == null ? "—" : air.pm25.toFixed(1)}
                        </strong>{" "}
                        <small>µg/m³</small>
                      </span>
                      <span>
                        PM₁₀{" "}
                        <strong>
                          {air?.pm10 == null ? "—" : air.pm10.toFixed(1)}
                        </strong>{" "}
                        <small>µg/m³</small>
                      </span>
                    </div>
                    <p className="api-freshness">
                      {air
                        ? `Air valid ${timeLabel(air.time, true, false, cityInfo(city).timezone)} · checked ${timeLabel(air.fetchedAt, false, true, cityInfo(city).timezone)} · ${cityInfo(city).timezone}`
                        : "Waiting for a current API reading"}
                    </p>
                    <details className="air-now__details">
                      <summary>Source & accuracy</summary>
                      <p>
                        Area-level Open-Meteo / CAMS model estimate, not a
                        street sensor. US EPA AQI differs from India’s CPCB
                        scale.
                      </p>
                      <p>
                        Rechecked every 10 minutes while this page is visible.
                        Refresh requests a new reading; values change when the
                        provider updates them.
                      </p>
                    </details>
                  </section>
                  <WeatherReadings
                    weather={weather}
                    loading={weatherLoading}
                    error={weatherError}
                  />
                  <div className="hero-actions">
                    <button
                      className="button primary large"
                      onClick={() => setPreferences(true)}
                    >
                      <ListChecks size={18} /> Make my family plan
                    </button>
                    <button
                      className="button subtle"
                      onClick={() => openAssistant()}
                    >
                      <Sparkles size={17} /> Ask Gemini
                    </button>
                  </div>
                  <div className="hero-trust">
                    <ShieldCheck size={15} />
                    <span>No sign-up. No location tracking.</span>
                  </div>
                </div>
                <AirScene motion={motion} />
              </section>
              <details className="forecast-disclosure">
                <summary>Next 24 hours · air-quality forecast</summary>
                <Forecast
                  hours={hours}
                  best={best}
                  loading={loading}
                  timezone={cityInfo(city).timezone}
                />
              </details>
            </>
          )}
          {active === "plan" && (
            <DailyPlan
              key={contextVersion}
              air={air}
              plan={plan}
              profile={profile}
              done={done}
              toggleDone={state.toggleDone}
              personalize={() => setPreferences(true)}
            />
          )}
        </div>
        <footer>
          <button
            className="brand-button"
            onClick={() => navigate("today")}
            aria-label="AirCare home"
          >
            <Brand />
          </button>
          <p>A little care for the air we share.</p>
          <button onClick={() => setGuide(true)}>Sources & privacy</button>
          <span>General guidance, not medical advice.</span>
        </footer>
      </main>
      <Modal
        open={guide}
        onClose={() => setGuide(false)}
        title="Sources, privacy & air guide"
        wide
      >
        <AirGuide />
      </Modal>
      <Modal
        open={preferences}
        onClose={() => setPreferences(false)}
        title="Build your family’s plan"
      >
        <Preferences
          profile={profile}
          onChange={state.updateProfile}
          onClose={() => {
            setPreferences(false);
            navigate("plan", true);
          }}
        />
      </Modal>
      <Modal
        open={assistant}
        onClose={() => setAssistant(false)}
        title="Ask AirCare"
        wide
      >
        <Assistant
          key={`${contextVersion}-${assistantSession}`}
          air={air}
          profile={profile}
          sample={sample}
          initialQuestion={assistantQuestion}
        />
      </Modal>
    </div>
  );
}
