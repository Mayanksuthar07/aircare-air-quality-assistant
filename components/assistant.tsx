"use client";
import { useEffect, useRef, useState } from "react";
import { Sparkles, Send, RefreshCw, Wind } from "lucide-react";
import {
  guidedReply,
  isUrgentQuestion,
  cityInfo,
  type AirData,
  type Profile,
} from "../lib/air";
export function Assistant({
  air,
  profile,
  sample,
  initialQuestion = "",
}: {
  air: AirData | null;
  profile: Profile;
  sample: number;
  initialQuestion?: string;
}) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [useAI, setUseAI] = useState(false);
  const [question, setQuestion] = useState(initialQuestion);
  const [messages, setMessages] = useState<
    { question: string; answer: string; mode: string }[]
  >([]);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const abort = new AbortController();
    void fetch("/api/chat", { signal: abort.signal })
      .then((r) => r.json())
      .then((d) =>
        setAvailable(Boolean((d as { aiAvailable?: boolean }).aiAvailable)),
      )
      .catch(() => {});
    return () => {
      abort.abort();
      controller.current?.abort();
    };
  }, []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, asking]);
  async function ask(text: string) {
    if (!air || asking || !text.trim()) return;
    const fallback = guidedReply(text, air, profile);
    const guidedMode = isUrgentQuestion(text) ? "safety" : "guided";
    if (!available || !useAI || guidedMode === "safety") {
      setQuestion("");
      setError("");
      setMessages((prev) => [
        ...prev.slice(-5),
        { question: text, answer: fallback, mode: guidedMode },
      ]);
      return;
    }
    const abort = new AbortController();
    controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 25000);
    setAsking(true);
    setError("");
    setQuestion("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abort.signal,
        body: JSON.stringify({
          city: air.city,
          question: text,
          profile,
          source: air.source,
          reading: air.source === "live" ? air : undefined,
          demoAQI: sample,
          useAI,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        answer: string;
        mode: string;
      };
      if (!response.ok) throw new Error(data.error || "Please try again.");
      if (!abort.signal.aborted)
        setMessages((prev) => [
          ...prev.slice(-5),
          { question: text, answer: data.answer, mode: data.mode },
        ]);
    } catch {
      setMessages((prev) => [
        ...prev.slice(-5),
        {
          question: text,
          answer: `AI is unavailable right now. Here is a guided answer instead.\n\n${fallback}`,
          mode: "guided",
        },
      ]);
    } finally {
      clearTimeout(timeout);
      setAsking(false);
    }
  }
  return (
    <div className="assistant">
      <div className="assistant-intro">
        <span className="feature-icon">
          <Wind size={26} />
        </span>
        <div>
          <h3>A little help with your next step.</h3>
          <p>
            {air
              ? `Using ${cityInfo(air.city).name} · ${air.source === "demo" ? "sample scenario" : "current model estimate"} · your preferences`
              : "Choose a city or a sample scenario to get started."}
          </p>
        </div>
      </div>
      <span className="mode-label">
        {available === null
          ? "Checking Gemini connection…"
          : available && useAI
            ? "Gemini AI enabled"
            : "Guided answers · rules-based"}
      </span>
      {available ? (
        <label className="ai-opt-in ai-opt-in--prominent">
          <input
            type="checkbox"
            checked={useAI}
            onChange={(e) => setUseAI(e.target.checked)}
            disabled={asking}
          />
          <span>
            <strong>Use Gemini AI</strong>
            <small>
              Sends your question and selected context to Google. Avoid personal
              medical details.
            </small>
          </span>
        </label>
      ) : (
        <p className="small-note">
          {available === null
            ? "Connecting to Gemini…"
            : "Gemini is unavailable. Guided answers still work."}
        </p>
      )}
      <div className="quick-questions">
        {[
          "Can I cycle today?",
          "How can I improve air at home?",
          "How should my family handle winter smog?",
        ].map((text) => (
          <button
            key={text}
            onClick={() => void ask(text)}
            disabled={asking || !air}
          >
            {text}
          </button>
        ))}
      </div>
      <div
        className="chat-messages"
        role="log"
        aria-label="Assistant conversation"
        aria-live="polite"
      >
        {messages.length === 0 && (
          <div className="chat-empty">
            <Sparkles size={24} />
            <p>
              Ask a question or choose one above.
              <br />
              Let’s turn your air-quality numbers into a useful next step.
            </p>
          </div>
        )}
        {messages.map((m, i) => (
          <div className="exchange" key={i}>
            <p className="question-bubble">{m.question}</p>
            <span className="response-label">
              {m.mode === "ai"
                ? "Gemini AI · based on the displayed estimate"
                : m.mode === "safety"
                  ? "Urgent safety guidance"
                  : "Guided response · not generated AI"}
            </span>
            <p className="answer-bubble">{m.answer}</p>
          </div>
        ))}
        {asking && (
          <p className="thinking">
            <RefreshCw className="spin" size={16} />
            Thinking about your day…
          </p>
        )}
        <div ref={bottom} />
      </div>
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
      >
        <label htmlFor="question" className="sr-only">
          Ask AirCare a question
        </label>
        <div className="chat-input">
          <input
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={1000}
            placeholder="What would you like to know?"
            disabled={!air || asking}
          />
          <button
            type="submit"
            aria-label="Send question"
            disabled={!air || asking || !question.trim()}
          >
            <Send size={19} />
          </button>
        </div>
        <p className="small-note">
          Guided answers run on this page. Your question and preferences are
          sent to the app server only when you enable Gemini AI. AirCare does
          not save conversations.
        </p>
      </form>
    </div>
  );
}
