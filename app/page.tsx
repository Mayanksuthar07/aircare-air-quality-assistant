"use client";
import { useEffect, useRef, useState } from "react";
import {
  Wind,
  LayoutDashboard,
  ListChecks,
  House,
  BookOpen,
  MapPin,
  RefreshCw,
  Leaf,
  Footprints,
  TramFront,
  Users,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Send,
  Download,
  Check,
  Sun,
  Clock3,
  CircleHelp,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import {
  CITIES,
  DEFAULT_PROFILE,
  SOURCES,
  bestWindow,
  category,
  demoAir,
  makePlan,
  timeLabel,
  type AirData,
  type City,
  type Profile,
} from "../lib/air";

function Skyline() {
  return (
    <svg viewBox="0 0 370 230" className="skyline" aria-hidden="true">
      <circle cx="267" cy="63" r="39" fill="#d4edac" />
      <path d="M0 185 Q100 150 175 181 T370 173 V230H0Z" fill="#47745b" />
      <g fill="#6b9278">
        <path d="M73 179v-79h36v79M119 181V70h47v111M177 186V114h35v72M224 185V93h47v92M283 187v-54h40v54" />
        <path d="M128 70V51h8v19M146 70V61h8v9" />
      </g>
      <g stroke="#bed5ae" strokeWidth="3" opacity=".65">
        <path d="M83 113h13m-13 14h13m-13 14h13m31-54h11m9 0h11m-31 17h11m9 0h11m-31 17h11m9 0h11m-31 17h11m9 0h11m40-9h11m-11 15h11m38-36h11m-11 15h11m-11 15h11m-11 15h11m34-4h15m-15 15h15" />
      </g>
      <path
        d="M18 230Q115 189 370 220"
        stroke="#a9ca94"
        strokeWidth="18"
        fill="none"
      />
      <g stroke="#b9d99f" strokeWidth="3" fill="#a4c88c">
        <path d="M43 204V147m0 28Q6 170 24 140q21 7 19 35m1-15q-5-30 18-34 13 22-18 34M339 215v-45m0 20q-26-4-21-24 25 0 21 24m0-9q-2-24 19-29 10 23-19 29" />
      </g>
      <path
        d="M203 36q9-8 18 0m-86 1q6-6 12 0"
        stroke="#d2e5bf"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}
const actionIcons = {
  activity: Footprints,
  home: House,
  travel: TramFront,
  community: Users,
};
export default function Home() {
  const [city, setCity] = useState<City>("delhi");
  const [air, setAir] = useState<AirData | null>(null);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);
  const [active, setActive] = useState("today");
  const [done, setDone] = useState<string[]>([]);
  const [sample, setSample] = useState(168);
  const [aiAvailable, setAIAvailable] = useState(false);
  const [useAI, setUseAI] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<
    { question: string; answer: string; mode: string }[]
  >([]);
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState("");
  const requestId = useRef(0);
  const chatVersion = useRef(0);
  const lastChat = useRef<HTMLDivElement>(null);
  async function loadCity(selected: City) {
    const id = ++requestId.current;
    chatVersion.current++;
    setCity(selected);
    setLoading(true);
    setError("");
    setAir(null);
    setDone([]);
    setMessages([]);
    try {
      const response = await fetch(`/api/air?city=${selected}`, {
        signal: AbortSignal.timeout(12000),
      });
      const result = (await response.json()) as AirData & { error?: string };
      if (!response.ok)
        throw new Error(result.error || "Air quality is unavailable.");
      if (id === requestId.current) {
        setAir(result);
        setNow(Date.now() / 1000);
      }
    } catch (e) {
      if (id === requestId.current)
        setError(e instanceof Error ? e.message : "Unable to load live data.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }
  useEffect(() => {
    void loadCity("delhi");
    void fetch("/api/chat")
      .then((r) => r.json())
      .then((d) =>
        setAIAvailable(Boolean((d as { aiAvailable?: boolean }).aiAvailable)),
      )
      .catch(() => {});
    const timer = setInterval(() => setNow(Date.now() / 1000), 60_000);
    return () => {
      clearInterval(timer);
      requestId.current++;
    };
  }, []);
  function preview(value: number) {
    requestId.current++;
    chatVersion.current++;
    setLoading(false);
    setError("");
    setSample(value);
    setAir(demoAir(city, value));
    setNow(Date.now() / 1000);
    setMessages([]);
    setDone([]);
  }
  const stale = air?.source === "live" && now - air.time > 7200;
  const usable = air && !stale ? air : null;
  const band = usable ? category(usable.aqi) : null;
  const plan = usable ? makePlan(usable, profile, now) : [];
  const best = usable ? bestWindow(usable.hours, profile, now) : null;
  const hours = usable?.hours.filter((h) => h.time >= now).slice(0, 24) ?? [];
  function updateProfile(next: Profile) {
    chatVersion.current++;
    setProfile(next);
    setDone([]);
    setMessages([]);
  }
  async function ask(text = question) {
    if (!text.trim() || !usable || asking) return;
    const context = chatVersion.current;
    setAsking(true);
    setChatError("");
    setQuestion("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: text,
          city,
          profile,
          source: usable.source,
          demoAQI: sample,
          useAI,
        }),
        signal: AbortSignal.timeout(25000),
      });
      const data = (await response.json()) as {
        error?: string;
        answer: string;
        mode: string;
      };
      if (!response.ok) throw new Error(data.error || "Unable to answer.");
      if (context === chatVersion.current) {
        setMessages((previous) => [
          ...previous.slice(-5),
          { question: text, answer: data.answer, mode: data.mode },
        ]);
        setTimeout(
          () =>
            lastChat.current?.scrollIntoView({
              behavior: "smooth",
              block: "nearest",
            }),
          50,
        );
      }
    } catch (e) {
      if (context === chatVersion.current)
        setChatError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setAsking(false);
    }
  }
  function downloadPlan() {
    if (!usable) return;
    const text = `SAANS — YOUR CLEAN-AIR PLAN\n${CITIES[city].name} | ${usable.source === "demo" ? "SAMPLE SCENARIO — NOT LIVE" : "Open-Meteo / CAMS model estimate"}\nUS EPA AQI: ${usable.aqi} (${band?.name})\nValid time: ${new Date(usable.time * 1000).toISOString()}\n\n${plan.map((p) => `${p.title}\n${p.detail}\nWhy: ${p.reason}\n${p.impact}`).join("\n\n")}\n\nGeneral guidance, not medical advice. US AQI is not Indian CPCB AQI. Follow local advisories.\nSources:\n${Object.values(SOURCES).join("\n")}`;
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "saans-clean-air-plan.txt";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="app-shell">
      <a href="#main" className="skip">
        Skip to main content
      </a>
      <aside className="sidebar">
        <a className="brand" href="#today" aria-label="Saans home">
          <span className="brand-icon">
            <Wind size={26} />
          </span>
          <span>
            saans<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="brand-sub">A little care. A better breath.</div>
        <nav aria-label="Main navigation">
          {[
            { id: "today", name: "Your air today", Icon: LayoutDashboard },
            { id: "plan", name: "Your daily plan", Icon: ListChecks },
            { id: "indoor", name: "Better air at home", Icon: House },
            { id: "about", name: "Understand your air", Icon: BookOpen },
          ].map(({ id, name, Icon }) => (
            <a
              key={id}
              aria-label={name}
              href={`#${id}`}
              className={active === id ? "nav-link selected" : "nav-link"}
              onClick={() => setActive(id)}
            >
              <Icon size={19} />
              {name}
            </a>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="leaf-circle">
            <Leaf size={21} />
          </span>
          <h3>
            Small changes.
            <br />A shared difference.
          </h3>
          <p>Cleaner air starts with the choices we make together.</p>
        </div>
        <div className="sidebar-bottom">
          <ShieldCheck size={16} />
          <span>No account. No tracking.</span>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">Your everyday clean-air companion</div>
          <div className="location-control">
            <MapPin size={17} />
            <label className="sr-only" htmlFor="city">
              Choose your city
            </label>
            <select
              id="city"
              value={city}
              onChange={(e) => void loadCity(e.target.value as City)}
            >
              {Object.entries(CITIES).map(([id, place]) => (
                <option value={id} key={id}>
                  {place.name}
                </option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
          <a href="#assistant" className="ask-top">
            <Sparkles size={16} />
            Ask Saans
          </a>
        </header>
        <main id="main">
          <section id="today" className="intro">
            <div>
              <div className="eyebrow">
                <span className="tiny-line" /> BREATHE A LITTLE EASIER
              </div>
              <h1>Your day, with clearer air.</h1>
              <p>Know what’s in the air. Find the next right step for you.</p>
            </div>
            <button
              className="icon-button refresh"
              aria-label="Refresh live air data"
              onClick={() => void loadCity(city)}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "spin" : ""} />
              {loading ? "Checking air…" : "Refresh data"}
            </button>
          </section>
          {air?.source === "demo" && (
            <div className="notice demo-notice" role="status">
              <CircleHelp size={18} />
              <span>
                <strong>Sample scenario</strong> · These values are fictional,
                for exploring how your plan changes.
              </span>
              <button onClick={() => void loadCity(city)}>Use live data</button>
            </div>
          )}
          {(error || stale) && (
            <div className="notice error-notice" role="alert">
              <CircleHelp size={18} />
              <span>
                {stale
                  ? "This reading is over two hours old. Refresh before using your plan."
                  : error}
              </span>
              <button onClick={() => preview(168)}>Try a sample</button>
            </div>
          )}
          <div className="dashboard-grid">
            <div className="primary-column">
              <section
                className={`air-card ${band?.tone ?? "empty"}`}
                aria-label="Current air quality"
                aria-busy={loading}
              >
                <div className="air-card-content">
                  <div className="air-location">
                    <MapPin size={15} />
                    {CITIES[city].name}, {CITIES[city].region}
                    <span>
                      {usable?.source === "demo" ? "SAMPLE" : "MODEL ESTIMATE"}
                    </span>
                  </div>
                  <h2>
                    {band?.short ??
                      (loading
                        ? "Getting a feel for your air."
                        : "Let’s check the air first.")}
                  </h2>
                  <div className="aqi-row">
                    <div className="aqi-value">{usable ? usable.aqi : "—"}</div>
                    <div className="aqi-meta">
                      <span className="status-pill">
                        {band?.name ??
                          (loading ? "Loading" : "Data unavailable")}
                      </span>
                      <span>US EPA Air Quality Index</span>
                    </div>
                  </div>
                  <p className="air-guidance">
                    {band
                      ? band.level >= 3
                        ? "Less time in traffic. Lighter outdoor plans. More care for the people who need it."
                        : "Let current conditions guide your routine, and check again before heading out."
                      : "A city-level forecast helps you plan. It cannot measure the air on your street or inside your home."}
                  </p>
                  <div className="air-updated">
                    <Clock3 size={13} />
                    {usable
                      ? `${timeLabel(usable.time, true)} IST · ${usable.source === "demo" ? "Fictional example" : "Open-Meteo / CAMS"}`
                      : "Updates when live data is available"}
                  </div>
                </div>
                <Skyline />
                <div className="pollutants">
                  <div>
                    <span>PM₂.₅</span>
                    <strong>
                      {usable?.pm25 == null ? "—" : usable.pm25.toFixed(1)}{" "}
                      <small>µg/m³</small>
                    </strong>
                  </div>
                  <div>
                    <span>PM₁₀</span>
                    <strong>
                      {usable?.pm10 == null ? "—" : usable.pm10.toFixed(1)}{" "}
                      <small>µg/m³</small>
                    </strong>
                  </div>
                  <div className="scale-note">
                    <ShieldCheck size={16} />
                    <span>
                      US AQI scale
                      <br />
                      Different from India’s CPCB AQI
                    </span>
                  </div>
                </div>
              </section>
              <section className="card forecast-card">
                <div className="section-top">
                  <div>
                    <h2>The next 24 hours</h2>
                    <p>A forecast to plan around, not a promise.</p>
                  </div>
                  <span className="subtle-pill">
                    <Clock3 size={13} /> IST
                  </span>
                </div>
                {hours.length > 1 ? (
                  <>
                    <div className="chart-wrap">
                      <svg
                        viewBox="0 0 640 155"
                        role="img"
                        aria-label={`US AQI forecast ranges from ${Math.min(...hours.map((h) => h.aqi))} to ${Math.max(...hours.map((h) => h.aqi))}. Exact values are in the forecast table below.`}
                      >
                        <defs>
                          <linearGradient
                            id="chart-fill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#7b9f58"
                              stopOpacity=".25"
                            />
                            <stop
                              offset="100%"
                              stopColor="#7b9f58"
                              stopOpacity="0"
                            />
                          </linearGradient>
                        </defs>
                        {[0, 1, 2].map((n) => (
                          <line
                            key={n}
                            x1="30"
                            x2="625"
                            y1={20 + n * 50}
                            y2={20 + n * 50}
                            stroke="#e9edeb"
                            strokeDasharray="4 5"
                          />
                        ))}
                        {(() => {
                          const max =
                            Math.max(100, ...hours.map((h) => h.aqi)) * 1.15;
                          const points = hours.map(
                            (h, i) =>
                              `${30 + (i * 595) / (hours.length - 1)},${125 - (h.aqi / max) * 110}`,
                          );
                          return (
                            <>
                              <text x="0" y="25" className="chart-axis">
                                {Math.round(max)}
                              </text>
                              <text x="8" y="128" className="chart-axis">
                                0
                              </text>
                              <path
                                d={`M${points.join(" L")} L625,135 L30,135Z`}
                                fill="url(#chart-fill)"
                              />
                              <polyline
                                points={points.join(" ")}
                                stroke="#547448"
                                strokeWidth="3"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                                fill="none"
                              />
                              {hours.map((h, i) =>
                                i % 5 === 0 ? (
                                  <text
                                    key={h.time}
                                    x={30 + (i * 595) / (hours.length - 1)}
                                    y="154"
                                    textAnchor={i === 0 ? "start" : "middle"}
                                    className="chart-axis"
                                  >
                                    {timeLabel(h.time)}
                                  </text>
                                ) : null,
                              )}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                    <div className="forecast-tip">
                      <Sun size={18} />
                      <span>
                        {best ? (
                          <>
                            Lowest in your preferred window:{" "}
                            <strong>
                              {timeLabel(best.time, true)} · AQI {best.aqi}
                            </strong>
                            . Check conditions again before going out.
                          </>
                        ) : (
                          "No forecast hour matches your preferred window."
                        )}
                      </span>
                    </div>
                    <details className="forecast-details">
                      <summary>View hourly values and forecast limits</summary>
                      <p>
                        City-level model estimates, not measurements at your
                        location. A lower value is not automatically safe. All
                        times are IST.
                      </p>
                      <div className="forecast-table">
                        <table>
                          <caption className="sr-only">
                            Hourly US AQI forecast
                          </caption>
                          <thead>
                            <tr>
                              <th>Time (IST)</th>
                              <th>US AQI</th>
                              <th>Category</th>
                            </tr>
                          </thead>
                          <tbody>
                            {hours.map((h) => (
                              <tr key={h.time}>
                                <td>{timeLabel(h.time, true)}</td>
                                <td>{h.aqi}</td>
                                <td>{category(h.aqi).name}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  </>
                ) : (
                  <div className="empty-chart">
                    <Wind size={30} />
                    <p>
                      {loading
                        ? "Your forecast is on its way."
                        : "No forecast available. Try refreshing or exploring a sample scenario."}
                    </p>
                  </div>
                )}
              </section>
            </div>
            <aside
              className="card profile-card"
              aria-labelledby="profile-heading"
            >
              <div className="section-top">
                <div>
                  <span className="overline">BUILT AROUND YOU</span>
                  <h2 id="profile-heading">Make it your day.</h2>
                </div>
                <SlidersHorizontal size={20} />
              </div>
              <p className="profile-intro">
                A few details turn air-quality numbers into useful choices.
              </p>
              <label className="sensitive-toggle">
                <span className="toggle-copy">
                  <ShieldCheck size={19} />
                  <span>
                    Extra care at home
                    <small>
                      Children, older adults, or anyone sensitive to air
                      pollution
                    </small>
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={profile.sensitive}
                  onChange={(e) =>
                    updateProfile({ ...profile, sensitive: e.target.checked })
                  }
                />
              </label>
              <label className="field-label" htmlFor="commute">
                How do you usually get around?
              </label>
              <div className="select-wrap">
                <select
                  id="commute"
                  value={profile.commute}
                  onChange={(e) =>
                    updateProfile({
                      ...profile,
                      commute: e.target.value as Profile["commute"],
                    })
                  }
                >
                  <option value="transit">Public transport</option>
                  <option value="car">Car or shared ride</option>
                  <option value="active">Walking or cycling</option>
                  <option value="home">Mostly from home</option>
                </select>
                <ChevronDown size={15} />
              </div>
              <label className="field-label" htmlFor="budget">
                Your clean-air budget
              </label>
              <div className="select-wrap">
                <select
                  id="budget"
                  value={profile.budget}
                  onChange={(e) =>
                    updateProfile({
                      ...profile,
                      budget: e.target.value as Profile["budget"],
                    })
                  }
                >
                  <option value="free">Start with no-cost changes</option>
                  <option value="moderate">Some room for essentials</option>
                  <option value="flexible">Flexible for filtration</option>
                </select>
                <ChevronDown size={15} />
              </div>
              <label className="field-label" htmlFor="time">
                Preferred outdoor window
              </label>
              <div className="select-wrap">
                <select
                  id="time"
                  value={profile.time}
                  onChange={(e) =>
                    updateProfile({
                      ...profile,
                      time: e.target.value as Profile["time"],
                    })
                  }
                >
                  <option value="any">Anytime · 6 AM–9 PM</option>
                  <option value="morning">Morning · 6 AM–12 PM</option>
                  <option value="afternoon">Afternoon · 12–5 PM</option>
                  <option value="evening">Evening · 5–9 PM</option>
                </select>
                <ChevronDown size={15} />
              </div>
              <div className="privacy-note">
                <ShieldCheck size={15} />
                <span>
                  Your plan updates instantly. Preferences stay in this page
                  unless you ask the assistant.
                </span>
              </div>
              <div className="scenario">
                <h3>Explore a different kind of day</h3>
                <p>Try a clearly labeled sample scenario.</p>
                <div className="scenario-buttons">
                  {[
                    { n: 42, label: "Good" },
                    { n: 168, label: "Unhealthy" },
                    { n: 340, label: "Hazardous" },
                  ].map((s) => (
                    <button
                      key={s.n}
                      onClick={() => preview(s.n)}
                      aria-pressed={air?.source === "demo" && sample === s.n}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
          <section id="plan" className="plan-section">
            <div className="section-heading">
              <div>
                <span className="overline">SMALL STEPS, REAL PURPOSE</span>
                <h2>Your clean-air plan</h2>
                <p>Practical choices shaped by your air and your routine.</p>
              </div>
              <button
                className="text-button"
                onClick={downloadPlan}
                disabled={!usable}
              >
                <Download size={16} />
                Save plan
              </button>
            </div>
            {plan.length ? (
              <>
                <div className="plan-cards">
                  {plan.map((action) => {
                    const Icon = actionIcons[action.kind];
                    const completed = done.includes(action.id);
                    return (
                      <article
                        className={`card action-card ${completed ? "completed" : ""}`}
                        key={action.id}
                      >
                        <div className="action-top">
                          <span className={`action-icon ${action.kind}`}>
                            <Icon size={21} />
                          </span>
                          <span className="action-tag">{action.tag}</span>
                          <button
                            className="complete-button"
                            aria-label={`${completed ? "Unmark" : "Mark"} ${action.title} as done`}
                            aria-pressed={completed}
                            onClick={() =>
                              setDone((prev) =>
                                completed
                                  ? prev.filter((id) => id !== action.id)
                                  : [...prev, action.id],
                              )
                            }
                          >
                            {completed && <Check size={15} />}
                          </button>
                        </div>
                        <h3>{action.title}</h3>
                        <p>{action.detail}</p>
                        <details>
                          <summary>Why this helps</summary>
                          <p>{action.reason}</p>
                          <p>{action.impact}</p>
                        </details>
                      </article>
                    );
                  })}
                </div>
                <div className="plan-progress">
                  <span>{done.length} of 4 steps checked for this plan</span>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={4}
                    aria-valuenow={done.length}
                    aria-label="Plan steps completed"
                  >
                    <span style={{ width: `${done.length * 25}%` }} />
                  </div>
                  <span>Every thoughtful choice counts.</span>
                </div>
              </>
            ) : (
              <div className="card empty-plan">
                <ListChecks size={24} />
                <p>
                  Your personalized steps will appear when air-quality data is
                  available. You can also try a sample scenario above.
                </p>
              </div>
            )}
          </section>
          <section id="assistant" className="assistant-section">
            <div className="assistant-info">
              <span className="sparkle-box">
                <Sparkles size={24} />
              </span>
              <span className="overline">A LITTLE MORE GUIDANCE</span>
              <h2>
                Let’s make sense
                <br />
                of your day.
              </h2>
              <p>
                Ask about your commute, your home, or a change you’re
                considering.
              </p>
              <div className="assistant-status">
                {aiAvailable && useAI
                  ? "Gemini AI enabled"
                  : "Guided assistant · rules-based"}
              </div>
            </div>
            <div className="chat-panel">
              <div className="chat-welcome">
                <span className="mini-brand">
                  <Wind size={20} />
                </span>
                <p>
                  Hi, I’m Saans. What would make breathing a little easier
                  today?
                </p>
              </div>
              <div className="prompt-chips">
                {[
                  "Can I cycle today?",
                  "How can I improve air at home?",
                  "When should I go outside?",
                ].map((q) => (
                  <button
                    key={q}
                    disabled={!usable || asking}
                    onClick={() => void ask(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
              {messages.length > 0 && (
                <div className="chat-messages" aria-live="polite">
                  {messages.map((m, i) => (
                    <div className="exchange" key={i}>
                      <p className="user-message">{m.question}</p>
                      <span className="response-label">
                        {m.mode === "ai"
                          ? "Gemini AI · review alongside your plan"
                          : m.mode === "safety"
                            ? "Urgent safety guidance"
                            : "Guided response · not generated AI"}
                      </span>
                      <p className="assistant-message">{m.answer}</p>
                    </div>
                  ))}
                  <div ref={lastChat} />
                </div>
              )}
              {chatError && (
                <p role="alert" className="chat-error">
                  {chatError}
                </p>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void ask();
                }}
              >
                <label className="sr-only" htmlFor="question">
                  Ask Saans a question
                </label>
                <div className="chat-input">
                  <input
                    id="question"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    maxLength={1000}
                    placeholder="Ask something about your air…"
                    disabled={!usable || asking}
                  />
                  <button
                    aria-label="Send question"
                    type="submit"
                    disabled={!usable || asking || !question.trim()}
                  >
                    {asking ? (
                      <RefreshCw size={19} className="spin" />
                    ) : (
                      <Send size={19} />
                    )}
                  </button>
                </div>
                <p className="chat-consent">
                  Sending shares your question, selected city, and preferences
                  with this app’s server. No conversation is saved by Saans.
                </p>
                {aiAvailable ? (
                  <label className="ai-consent">
                    <input
                      type="checkbox"
                      checked={useAI}
                      onChange={(e) => setUseAI(e.target.checked)}
                    />
                    Use Gemini AI; also send this context to Google. Avoid
                    personal medical details.
                  </label>
                ) : (
                  <p className="chat-consent">
                    Live AI is not configured. Guided answers and your
                    personalized plan still work.
                  </p>
                )}
              </form>
            </div>
          </section>
          <section id="indoor" className="indoor-section">
            <div>
              <span className="overline">YOUR SPACE, A LITTLE BETTER</span>
              <h2>Clean air begins at home.</h2>
              <p>
                Start with the source. Small, low-cost changes can make your
                indoor routine more thoughtful.
              </p>
              <a
                href={SOURCES.indoor}
                target="_blank"
                rel="noreferrer"
                className="source-link"
              >
                Read EPA indoor-air guidance <ExternalLink size={14} />
              </a>
            </div>
            <div className="indoor-tips">
              <div>
                <span>
                  <Wind size={21} />
                </span>
                <h3>Ventilate thoughtfully</h3>
                <p>
                  Balance outdoor pollution, cooking fumes, and heat. Don’t seal
                  a room at the expense of safe ventilation.
                </p>
              </div>
              <div>
                <span>
                  <House size={21} />
                </span>
                <h3>Reduce indoor sources</h3>
                <p>
                  Skip incense and candles. Use kitchen exhaust and damp-clean
                  dust instead of stirring it into the air.
                </p>
              </div>
              <div>
                <span>
                  <Leaf size={21} />
                </span>
                <h3>Choose real filtration</h3>
                <p>
                  Consider a correctly sized HEPA filter if your budget allows.
                  Plants and fragrances don’t replace it.
                </p>
              </div>
            </div>
          </section>
          <section id="about" className="about-section">
            <div className="section-heading">
              <div>
                <span className="overline">CLARITY, WITHOUT THE GUESSWORK</span>
                <h2>Know what the numbers mean.</h2>
              </div>
              <a
                href={SOURCES.aqi}
                target="_blank"
                rel="noreferrer"
                className="source-link"
              >
                US EPA AQI guide <ExternalLink size={14} />
              </a>
            </div>
            <div className="aqi-legend">
              {[
                { value: "0–50", name: "Good", tone: "good" },
                { value: "51–100", name: "Moderate", tone: "moderate" },
                {
                  value: "101–150",
                  name: "Sensitive groups",
                  tone: "sensitive",
                },
                { value: "151–200", name: "Unhealthy", tone: "unhealthy" },
                {
                  value: "201–300",
                  name: "Very unhealthy",
                  tone: "very-unhealthy",
                },
                { value: "301+", name: "Hazardous", tone: "hazardous" },
              ].map((b) => (
                <div key={b.value} className={b.tone}>
                  <span />
                  <strong>{b.value}</strong>
                  <p>{b.name}</p>
                </div>
              ))}
            </div>
            <div className="method-notes">
              <p>
                <strong>Model estimates, not a street sensor.</strong> Data
                comes from <a href={SOURCES.data}>Open-Meteo</a> and{" "}
                <a href={SOURCES.cams}>CAMS</a>. Global model resolution is
                approximately 45 km. Forecasts can differ from local monitoring
                stations.
              </p>
              <p>
                <strong>General guidance, not medical advice.</strong> Saans
                uses the US EPA AQI scale, which differs from India’s CPCB AQI.
                Follow local advisories and your clinician’s guidance. Seek
                urgent help for severe breathing difficulty or chest pain.
              </p>
              <p>
                <strong>Your privacy matters.</strong> No analytics, accounts,
                location permission, or stored health profile. Preferences and
                checkmarks reset when you reload. Providers may retain requests
                under their own policies.
              </p>
            </div>
          </section>
          <footer>
            <a className="footer-brand" href="#today">
              <Wind size={20} />
              saans.
            </a>
            <span>Built for better everyday choices.</span>
            <span>PromptWars · Main Challenge 06</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
