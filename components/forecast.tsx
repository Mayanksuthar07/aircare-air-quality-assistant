import { Clock3, Sun } from "lucide-react";
import { category, timeLabel, type Hour } from "../lib/air";
export function Forecast({
  hours,
  best,
  loading,
  timezone,
}: {
  hours: Hour[];
  best: Hour | null;
  loading: boolean;
  timezone: string;
}) {
  const sampled = hours.filter((_, i) => i % 4 === 0).slice(0, 6);
  return (
    <section className="forecast panel" aria-labelledby="forecast-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">A LITTLE LOOK AHEAD</span>
          <h2 id="forecast-title">Pick a better moment.</h2>
        </div>
        <span className="quiet-label">
          <Clock3 size={15} />
          Next 24 hours · {timezone}
        </span>
      </div>
      {sampled.length ? (
        <>
          <div className="hour-strip">
            {sampled.map((h) => (
              <div key={h.time} className={`hour ${category(h.aqi).tone}`}>
                <span>{timeLabel(h.time, false, false, timezone)}</span>
                <strong>{h.aqi}</strong>
                <span className="hour-band">{category(h.aqi).name}</span>
                <div className="hour-line" />
              </div>
            ))}
          </div>
          {best && (
            <div className="forecast-insight">
              <Sun size={20} />
              <p>
                Lowest in your preferred window:{" "}
                <strong>
                  {timeLabel(best.time, true, false, timezone)} · AQI {best.aqi}
                </strong>
                . Lower doesn’t always mean safe.
              </p>
            </div>
          )}
          <details className="forecast-more">
            <summary>All hourly values and forecast details</summary>
            <p>
              Forecasts are area-level estimates. Check again before going out.
              All values use US EPA AQI.
            </p>
            <div className="table-scroll">
              <table>
                <caption className="sr-only">
                  Hourly air-quality forecast
                </caption>
                <thead>
                  <tr>
                    <th>Time ({timezone})</th>
                    <th>US AQI</th>
                    <th>Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {hours.map((h) => (
                    <tr key={h.time}>
                      <td>{timeLabel(h.time, true, false, timezone)}</td>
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
        <div className="empty-state">
          <Clock3 size={28} />
          <p>
            {loading
              ? "Checking the hours ahead…"
              : "No hourly forecast is available. Try refreshing your city."}
          </p>
        </div>
      )}
    </section>
  );
}
