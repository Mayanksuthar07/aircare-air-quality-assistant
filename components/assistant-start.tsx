"use client";
import { useEffect, useState } from "react";
import { Sparkles, MessageCircle } from "lucide-react";
import { cityInfo, HOUSEHOLDS, type AirData, type Profile } from "../lib/air";

export function AssistantStart({
  air,
  profile,
  onAsk,
}: {
  air: AirData | null;
  profile: Profile;
  onAsk: (question?: string) => void;
}) {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<"checking" | "ai" | "guided">("checking");
  useEffect(() => {
    const abort = new AbortController();
    void fetch("/api/chat", { signal: abort.signal })
      .then((response) => response.json())
      .then((data) =>
        setMode(
          data &&
            typeof data === "object" &&
            "aiAvailable" in data &&
            data.aiAvailable === true
            ? "ai"
            : "guided",
        ),
      )
      .catch(() => {
        if (!abort.signal.aborted) setMode("guided");
      });
    return () => abort.abort();
  }, []);
  return (
    <section
      className="assistant-start"
      aria-labelledby="assistant-start-title"
    >
      <div className="assistant-start-heading">
        <span className="feature-icon">
          <Sparkles size={23} />
        </span>
        <div>
          <span className="eyebrow">YOUR FAMILY. YOUR ROUTINE.</span>
          <h2 id="assistant-start-title">Let’s work out your smog-day plan.</h2>
        </div>
        <span className="mode-label">
          {mode === "checking"
            ? "Checking assistant…"
            : mode === "ai"
              ? "Gemini available · opt in to use"
              : "Guided assistant · AI not connected"}
        </span>
      </div>
      <p>
        Ask about school runs, a cleaner home, or a lower-emission commute. Get
        practical choices and an explanation of how they help.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onAsk(question);
        }}
      >
        <label htmlFor="start-question" className="field-label">
          What would you like help with?
        </label>
        <div className="assistant-start-input">
          <input
            id="start-question"
            value={question}
            maxLength={1000}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="How should my family handle winter smog?"
          />
          <button className="button primary" type="submit">
            <MessageCircle size={18} />
            Ask AirCare
          </button>
        </div>
      </form>
      <div className="quick-questions">
        {[
          "Plan for my children",
          "No-cost indoor air hacks",
          "Help my school community",
        ].map((text) => (
          <button key={text} onClick={() => onAsk(text)}>
            {text}
          </button>
        ))}
      </div>
      <p className="small-note">
        {air
          ? `${cityInfo(air.city).name} · ${HOUSEHOLDS[profile.household]} · ${air.source === "demo" ? "fictional sample" : "current model estimate"}`
          : "Choose a city to add current air-quality context."}{" "}
        · You can review your question before sending.
      </p>
    </section>
  );
}
