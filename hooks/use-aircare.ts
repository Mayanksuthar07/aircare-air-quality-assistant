"use client";
import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_PROFILE,
  demoAir,
  makePlan,
  bestWindow,
  type AirData,
  type City,
  type Profile,
} from "../lib/air";

/** Owns data fetching and user context; never persists household information. */
export function useAirCare() {
  const [city, setCity] = useState<City>("delhi");
  const [air, setAir] = useState<AirData | null>(null);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [sample, setSample] = useState(168);
  const [contextVersion, setContextVersion] = useState(0);
  const requestId = useRef(0);
  const controller = useRef<AbortController | null>(null);
  function resetContext() {
    setDone([]);
    setContextVersion((v) => v + 1);
  }
  async function loadCity(selected: City) {
    const id = ++requestId.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 12000);
    setCity(selected);
    setLoading(true);
    setError("");
    setAir(null);
    resetContext();
    try {
      const response = await fetch(`/api/air?city=${selected}`, {
        signal: abort.signal,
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
        setError(
          abort.signal.aborted
            ? "The data request took too long. Please try again."
            : e instanceof Error
              ? e.message
              : "Unable to load live data.",
        );
    } finally {
      clearTimeout(timeout);
      if (id === requestId.current) setLoading(false);
    }
  }
  useEffect(() => {
    void loadCity("delhi");
    const interval = setInterval(() => setNow(Date.now() / 1000), 60000);
    return () => {
      clearInterval(interval);
      requestId.current++;
      controller.current?.abort();
    };
  }, []);
  function preview(value: number) {
    requestId.current++;
    controller.current?.abort();
    setLoading(false);
    setError("");
    setSample(value);
    setAir(demoAir(city, value));
    setNow(Date.now() / 1000);
    resetContext();
  }
  function updateProfile(next: Profile) {
    setProfile(next);
    resetContext();
  }
  const stale = Boolean(air?.source === "live" && now - air.time > 7200);
  const usable = air && !stale ? air : null;
  const plan = usable ? makePlan(usable, profile, now) : [];
  const best = usable ? bestWindow(usable.hours, profile, now) : null;
  const hours =
    usable?.hours.filter((h) => h.time >= now && h.time <= now + 86400) ?? [];
  function toggleDone(id: string) {
    setDone((previous) =>
      previous.includes(id)
        ? previous.filter((v) => v !== id)
        : [...previous, id],
    );
  }
  return {
    city,
    air: usable,
    profile,
    loading,
    error: stale
      ? "This reading is over two hours old. Refresh to update your plan."
      : error,
    now,
    done,
    sample,
    contextVersion,
    loadCity,
    preview,
    updateProfile,
    plan,
    best,
    hours,
    toggleDone,
  };
}
export type AirCareState = ReturnType<typeof useAirCare>;
