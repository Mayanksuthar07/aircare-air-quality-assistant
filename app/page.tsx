"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  Sparkles,
  RefreshCw,
  MapPin,
  ShieldCheck,
  Footprints,
  House,
  TrainFront,
  LayoutDashboard,
  ListChecks,
  BookOpen,
  SlidersHorizontal,
  FlaskConical,
  CircleHelp,
  Sun,
  Moon,
  Pause,
  Play,
} from "lucide-react";
import { CITIES, category, timeLabel } from "../lib/air";
import { useAirCare } from "../hooks/use-aircare";
import { Brand, Modal, Preferences } from "../components/aircare-ui";
import { Forecast } from "../components/forecast";
import { DailyPlan } from "../components/daily-plan";
import { Assistant } from "../components/assistant";
import { AirScene } from "../components/air-scene";
import { AirGuide } from "../components/air-guide";
import { AssistantStart } from "../components/assistant-start";
import { CityPicker } from "../components/city-picker";

const TABS = [
  { id: "today", label: "Today", Icon: LayoutDashboard },
  { id: "plan", label: "My plan", Icon: ListChecks },
  { id: "guide", label: "Air guide", Icon: BookOpen },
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
  } = state;
  const [active, setActive] = useState<Tab>("today");
  const [theme, setTheme] = useState<"night" | "day">("night");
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
      data-motion={motion ? "on" : "off"}
    >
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
              onClick={() =>
                setTheme((value) => (value === "night" ? "day" : "night"))
              }
              aria-label={
                theme === "night"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              title={theme === "night" ? "Light theme" : "Dark theme"}
            >
              {theme === "night" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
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
              onClick={() => void state.loadCity(city)}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? "spin" : ""} />
              <span>{loading ? "Checking…" : "Refresh"}</span>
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
        {air?.source === "demo" && (
          <div className="notice sample-notice" role="status">
            <FlaskConical size={19} />
            <p>
              <strong>You’re exploring a sample.</strong> These are fictional
              values, not today’s air.
            </p>
            <button onClick={() => void state.loadCity(city)}>
              Back to live data
            </button>
          </div>
        )}
        {error && (
          <div className="notice error-notice" role="alert">
            <CircleHelp size={19} />
            <p>{error}</p>
            <button onClick={() => state.preview(168)}>Try a sample</button>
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
                    Know your air.
                    <br />
                    <em>Make a better day.</em>
                  </h1>
                  <p>
                    Simple choices for winter smog, a cleaner home, and a
                    lower-emission routine.
                  </p>
                  <section
                    className={`air-now ${band?.tone ?? ""}`}
                    aria-label="Current air quality"
                    aria-busy={loading}
                  >
                    <div className="air-now__top">
                      <span>
                        <MapPin size={15} /> {CITIES[city].name}
                      </span>
                      <span className="data-tag">
                        {air?.source === "demo"
                          ? "SAMPLE"
                          : air
                            ? "CURRENT MODEL"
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
                    <details className="air-now__details">
                      <summary>
                        {air
                          ? `${timeLabel(air.time, true)} IST · Data & pollutants`
                          : "About this estimate"}
                      </summary>
                      <p>
                        City-level Open-Meteo / CAMS model estimate, not a
                        street sensor. US EPA AQI differs from India’s CPCB
                        scale.
                      </p>
                      {air?.source === "live" && (
                        <p>
                          Fetched {timeLabel(air.fetchedAt)} IST · cached up to
                          15 minutes
                        </p>
                      )}
                      {air?.source === "demo" && (
                        <p>Fictional sample, not current conditions.</p>
                      )}
                      <dl>
                        <div>
                          <dt>PM₂.₅</dt>
                          <dd>
                            {air?.pm25 == null
                              ? "Unavailable"
                              : `${air.pm25.toFixed(1)} µg/m³`}
                          </dd>
                        </div>
                        <div>
                          <dt>PM₁₀</dt>
                          <dd>
                            {air?.pm10 == null
                              ? "Unavailable"
                              : `${air.pm10.toFixed(1)} µg/m³`}
                          </dd>
                        </div>
                      </dl>
                    </details>
                  </section>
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
              <section
                className="decision-section"
                aria-labelledby="decision-title"
              >
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">
                      LESS GUESSWORK. ONE STEP AT A TIME.
                    </span>
                    <h2 id="decision-title">What should I do now?</h2>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => navigate("plan", true)}
                  >
                    My full plan
                  </button>
                </div>
                <div className="decision-strip">
                  {[
                    {
                      title: "Going outside",
                      Icon: Footprints,
                      action: plan[0],
                    },
                    { title: "At home", Icon: House, action: plan[1] },
                    {
                      title: "Getting around",
                      Icon: TrainFront,
                      action: plan[2],
                    },
                  ].map(({ title, Icon, action }) => (
                    <article className="decision-card" key={title}>
                      <div className="decision-card__label">
                        <span className="decision-icon">
                          <Icon size={21} />
                        </span>
                        <span>{title}</span>
                      </div>
                      <h3>
                        {action?.title ??
                          (loading
                            ? "Checking your air…"
                            : "Refresh your air data")}
                      </h3>
                      <p>
                        {action?.detail ??
                          "Your next step will appear when current data is available."}
                      </p>
                      {action && (
                        <details>
                          <summary>Why this helps</summary>
                          <p>{action.impact}</p>
                        </details>
                      )}
                    </article>
                  ))}
                </div>
              </section>
              <AssistantStart
                air={air}
                profile={profile}
                onAsk={openAssistant}
              />
              <Forecast hours={hours} best={best} loading={loading} />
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
          {active === "guide" && <AirGuide />}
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
          <button onClick={() => navigate("guide", true)}>
            Sources & privacy
          </button>
          <span>General guidance, not medical advice.</span>
        </footer>
      </main>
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
