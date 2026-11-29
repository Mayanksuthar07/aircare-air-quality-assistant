"use client";
import { useState } from "react";
import {
  Check,
  Download,
  Copy,
  Footprints,
  House,
  TramFront,
  Users,
  ShieldCheck,
  Leaf,
} from "lucide-react";
import {
  cityInfo,
  HOUSEHOLDS,
  SOURCES,
  category,
  type Action,
  type AirData,
  type Profile,
} from "../lib/air";
import { WinterRoutine } from "./winter-routine";
import { CommunityNote } from "./community-note";
const impactLabels = {
  activity: "Less exposure",
  home: "Cleaner indoor air",
  travel: "Your travel impact",
  community: "Shared benefit",
};
const icons = {
  activity: Footprints,
  home: House,
  travel: TramFront,
  community: Users,
};
export function planText(air: AirData, plan: Action[]) {
  return `AIRCARE — YOUR DAILY PLAN\n${cityInfo(air.city).name} | ${air.source === "demo" ? "SAMPLE SCENARIO — NOT LIVE" : "Open-Meteo / CAMS model estimate"}\nUS EPA AQI ${air.aqi}: ${category(air.aqi).name}\nValid time: ${new Date(air.time * 1000).toISOString()}\n\n${plan.map((p) => `${p.title}\n${p.detail}\nWhy: ${p.reason}\n${p.impact}`).join("\n\n")}\n\nGeneral guidance, not medical advice. US AQI is not Indian CPCB AQI. Follow local advisories.\n${Object.values(SOURCES).join("\n")}`;
}
export function DailyPlan({
  air,
  plan,
  done,
  toggleDone,
  personalize,
  profile,
}: {
  air: AirData | null;
  plan: Action[];
  done: string[];
  toggleDone: (id: string) => void;
  personalize: () => void;
  profile: Profile;
}) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    if (!air) return;
    try {
      await navigator.clipboard.writeText(planText(air, plan));
      setFeedback("Plan copied. You can paste it wherever you like.");
    } catch {
      setFeedback("Copy isn’t available here. Use Download instead.");
    }
  }
  function download() {
    if (!air) return;
    const url = URL.createObjectURL(
      new Blob([planText(air, plan)], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "aircare-daily-plan.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback("Your plan download has started.");
  }
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">YOUR FAMILY’S SMOG-DAY PLAN</span>
        <h1>Less exposure. Fewer emissions.</h1>
        <p>
          {air
            ? `${cityInfo(air.city).name} · ${HOUSEHOLDS[profile.household]} · `
            : ""}
          Daily routines, indoor air hacks, and community action—with the
          expected effect of each choice.
        </p>
      </div>
      <div className="plan-toolbar">
        <button className="button subtle" onClick={personalize}>
          Change my preferences
        </button>
        <div>
          <button
            className="button subtle"
            onClick={() => void copy()}
            disabled={!air}
          >
            <Copy size={17} />
            Copy
          </button>
          <button className="button primary" onClick={download} disabled={!air}>
            <Download size={17} />
            Download
          </button>
        </div>
      </div>
      <p className="feedback" role="status">
        {feedback}
      </p>
      {plan.length ? (
        <>
          <div className="plan-progress">
            <div>
              <strong>{done.length} of 4</strong>
              <span>steps checked</span>
            </div>
            <div
              role="progressbar"
              aria-label="Daily plan progress"
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={done.length}
            >
              <span style={{ width: `${done.length * 25}%` }} />
            </div>
            <span>
              {done.length === 4
                ? "A thoughtful day, one step at a time."
                : "Start with what works for you."}
            </span>
          </div>
          <div className="plan-grid">
            {plan.map((item) => {
              const Icon = icons[item.kind];
              const checked = done.includes(item.id);
              return (
                <article
                  key={item.id}
                  className={`plan-card panel ${checked ? "checked" : ""}`}
                >
                  <div className="plan-card-top">
                    <span className={`feature-icon ${item.kind}`}>
                      <Icon size={23} />
                    </span>
                    <span className="tag">{item.tag}</span>
                    <button
                      aria-label={`${checked ? "Unmark" : "Complete"} ${item.title}`}
                      aria-pressed={checked}
                      onClick={() => toggleDone(item.id)}
                      className="check-button"
                    >
                      {checked && <Check size={18} />}
                    </button>
                  </div>
                  {item.instead && (
                    <p className="swap-from">
                      <span>Instead of</span>
                      {item.instead}
                    </p>
                  )}
                  <span className="swap-to">Try this</span>
                  <h2>{item.title}</h2>
                  <p>{item.detail}</p>
                  <div className="action-effect">
                    <span>
                      <Leaf size={16} />
                      {impactLabels[item.kind]}
                    </span>
                    <p>{item.impact}</p>
                  </div>
                  <details>
                    <summary>Why this helps</summary>
                    <p>{item.reason}</p>
                    <a
                      href={
                        item.kind === "home"
                          ? SOURCES.indoor
                          : item.kind === "community"
                            ? SOURCES.community
                            : SOURCES.activity
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      Read the guidance
                    </a>
                  </details>
                </article>
              );
            })}
          </div>
          {done.length === plan.length && (
            <div className="plan-complete" role="status">
              <Leaf size={26} />
              <div>
                <strong>
                  Four thoughtful steps. A plan put into practice.
                </strong>
                <p>
                  All steps checked. Keep following current local advisories as
                  the air changes.
                </p>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state panel">
          <ShieldCheck size={30} />
          <h2>Let’s check your air first.</h2>
          <p>Choose a city on Today, or try a sample in Explore.</p>
        </div>
      )}
      {air && <WinterRoutine air={air} profile={profile} />}
      {air && <CommunityNote air={air} profile={profile} />}
      <p className="small-note">
        Expected effects describe how choices can help. They are not measured
        pollution savings or proof that air is safe.
      </p>
      <p className="small-note">
        Checkmarks stay in this visit only. Updating your city or preferences
        starts a fresh plan.
      </p>
    </>
  );
}
