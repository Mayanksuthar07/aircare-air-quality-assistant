import {
  Wind,
  House,
  Leaf,
  ExternalLink,
  ShieldCheck,
  Heart,
  MapPin,
} from "lucide-react";
import { SOURCES } from "../lib/air";
export function AirGuide() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">CLEAR ANSWERS. NO JARGON.</span>
        <h1>A little air knowledge.</h1>
        <p>Understand the number, then make a useful change.</p>
      </div>
      <section className="panel guide-scale">
        <div className="section-heading">
          <div>
            <h2>What does AQI mean?</h2>
            <p>
              The Air Quality Index describes outdoor air pollution. Lower is
              generally better.
            </p>
          </div>
          <Wind size={27} />
        </div>
        <div className="aqi-scale">
          {[
            {
              label: "Good",
              range: "0–50",
              tone: "good",
              text: "Air quality is generally satisfactory.",
            },
            {
              label: "Moderate",
              range: "51–100",
              tone: "moderate",
              text: "Unusually sensitive people may need extra care.",
            },
            {
              label: "Sensitive groups",
              range: "101–150",
              tone: "sensitive",
              text: "Sensitive groups should reduce prolonged or heavy outdoor exertion.",
            },
            {
              label: "Unhealthy",
              range: "151–200",
              tone: "unhealthy",
              text: "Everyone should reduce prolonged or heavy outdoor exertion.",
            },
            {
              label: "Very unhealthy",
              range: "201–300",
              tone: "very-unhealthy",
              text: "Move strenuous outdoor plans indoors; sensitive groups need extra care.",
            },
            {
              label: "Hazardous",
              range: "301+",
              tone: "hazardous",
              text: "Avoid outdoor exertion and follow local advisories.",
            },
          ].map((s) => (
            <div key={s.tone} className={`scale-item ${s.tone}`}>
              <span className="scale-swatch" />
              <strong>{s.range}</strong>
              <div>
                <h3>{s.label}</h3>
                <p>{s.text}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="scale-disclosure">
          <strong>AirCare uses the US EPA AQI scale.</strong> India’s CPCB AQI
          uses a different scale. Do not compare the numbers directly.
        </p>
        <a
          className="text-link"
          href={SOURCES.aqi}
          target="_blank"
          rel="noreferrer"
        >
          Read the AirNow guide <ExternalLink size={15} />
        </a>
      </section>
      <section className="home-tips">
        <div className="section-heading">
          <div>
            <span className="eyebrow">START WHERE YOU ARE</span>
            <h2>A better indoor routine.</h2>
          </div>
        </div>
        <div className="tips-grid">
          {[
            {
              Icon: Wind,
              title: "Ventilate thoughtfully",
              body: "Balance outdoor pollution, cooking fumes, and heat. Don’t close a room at the expense of safe ventilation.",
            },
            {
              Icon: House,
              title: "Reduce the source",
              body: "Skip smoke, incense, and candles. Use kitchen exhaust and damp-clean dust instead of stirring it up.",
            },
            {
              Icon: Leaf,
              title: "Filter, don’t fragrance",
              body: "A correctly sized HEPA purifier can help if your budget allows. Plants and fragrances do not replace filtration.",
            },
          ].map(({ Icon, title, body }) => (
            <article className="panel tip-card" key={title}>
              <span className="feature-icon">
                <Icon size={24} />
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="panel source-notes">
        <h2>Good to know.</h2>
        <details>
          <summary>
            <MapPin size={18} />
            Where does the data come from?
          </summary>
          <p>
            <a href={SOURCES.data}>Open-Meteo</a> delivers{" "}
            <a href={SOURCES.cams}>CAMS</a> area-level model estimates, with
            global resolution of approximately 45 km. They are not measurements
            from your street or home. A reading older than two hours is not used
            for recommendations.
          </p>
          <p>
            Current weather comes from{" "}
            <a href="https://open-meteo.com/en/docs">
              Open-Meteo’s weather models
            </a>
            . Weather codes and day/night data control the decorative
            background; weather does not determine AQI. Refresh requests fresh
            data, with automatic checks every 10 minutes while this page is
            visible.
          </p>
        </details>
        <details>
          <summary>
            <Heart size={18} />
            How should I use the advice?
          </summary>
          <p>
            Use it for general environmental guidance, not medical advice.
            Follow local authority advisories and your clinician’s guidance.
            Seek urgent medical help for severe breathing difficulty or chest
            pain. We cannot measure your indoor air or personal exposure.
          </p>
          <a href={SOURCES.indoor}>EPA indoor-air guidance</a> ·{" "}
          <a href={SOURCES.activity}>AirNow health guidance</a>
        </details>
        <details>
          <summary>
            <ShieldCheck size={18} />
            What happens to my information?
          </summary>
          <p>
            There are no accounts or analytics. Your selected preferences, chat,
            and checkmarks stay in this visit and reset on reload. Public air
            and weather data load directly from Open-Meteo, which receives the
            selected coordinates and your network connection information. City
            searches are sent to Open-Meteo’s geocoding service. “Use my
            location” asks permission, rounds your coordinates to roughly a
            kilometre, and uses them only for this visit. Guided answers run on
            this page. Enabling Gemini AI sends your question, place name, and
            preferences to the app server and Google. Device coordinates are not
            included in the Gemini prompt. AirCare does not save conversations.
            Providers have their own retention policies.
          </p>
        </details>
      </section>
    </>
  );
}
