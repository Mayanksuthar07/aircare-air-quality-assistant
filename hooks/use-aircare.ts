"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadBrowserAir } from "../lib/air-client";
import { loadBrowserWeather } from "../lib/weather-client";
import { type WeatherData } from "../lib/weather";
import {
  DEFAULT_PROFILE,
  cityKey,
  cityInfo,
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
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState("");
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [sample, setSample] = useState(168);
  const [contextVersion, setContextVersion] = useState(0);
  const request = useRef({ id: 0, controller: null as AbortController | null });
  const weatherRequest = useRef({
    id: 0,
    controller: null as AbortController | null,
  });
  const selectedCity = useRef<City>("delhi");
  const lastRefresh = useRef(0);
  const previewing = useRef(false);
  function resetContext() {
    setDone([]);
    setContextVersion((v) => v + 1);
  }
  const fetchCity = useCallback((selected: City, force = false) => {
    const active = request.current;
    const id = ++active.id;
    active.controller?.abort();
    const abort = new AbortController();
    active.controller = abort;
    const timeout = setTimeout(() => abort.abort(), 12000);
    return loadBrowserAir(selected, abort.signal, { force })
      .then((result) => {
        if (id === active.id) {
          setAir(result);
          setNow(Date.now() / 1000);
        }
      })
      .catch((e: unknown) => {
        if (id === active.id)
          setError(
            abort.signal.aborted
              ? "The data request took too long. Please try again."
              : e instanceof Error
                ? e.message
                : "Unable to load live data.",
          );
      })
      .finally(() => {
        clearTimeout(timeout);
        if (id === active.id) {
          active.controller = null;
          setLoading(false);
        }
      });
  }, []);
  const fetchWeather = useCallback((selected: City, force = false) => {
    const active = weatherRequest.current;
    const id = ++active.id;
    active.controller?.abort();
    const abort = new AbortController();
    active.controller = abort;
    const timeout = setTimeout(() => abort.abort(), 12000);
    return loadBrowserWeather(selected, abort.signal, { force })
      .then((result) => {
        if (id === active.id) {
          setWeather(result);
          setNow(Date.now() / 1000);
        }
      })
      .catch((e: unknown) => {
        if (id === active.id)
          setWeatherError(
            abort.signal.aborted
              ? "The weather request took too long. Please try again."
              : e instanceof Error
                ? e.message
                : "Unable to load current weather.",
          );
      })
      .finally(() => {
        clearTimeout(timeout);
        if (id === active.id) {
          active.controller = null;
          setWeatherLoading(false);
        }
      });
  }, []);

  const reload = useCallback(
    (selected: City, force: boolean) => {
      previewing.current = false;
      setError("");
      setWeatherError("");
      setLoading(true);
      setWeatherLoading(true);
      lastRefresh.current = Date.now();
      // Each request handles its own result; one provider cannot hide the other.
      return Promise.all([
        fetchCity(selected, force),
        fetchWeather(selected, force),
      ]);
    },
    [fetchCity, fetchWeather],
  );

  function loadCity(selected: City) {
    const changed = cityKey(selected) !== cityKey(selectedCity.current);
    selectedCity.current = selected;
    setCity(selected);
    if (changed) {
      setAir(null);
      setWeather(null);
      resetContext();
    }
    return reload(selected, !changed);
  }
  function refresh() {
    return reload(selectedCity.current, true);
  }
  useEffect(() => {
    // Initial state already represents a loading Delhi request. Only user-driven
    // changes need the synchronous context reset performed by loadCity.
    const active = request.current;
    const activeWeather = weatherRequest.current;
    lastRefresh.current = Date.now();
    void fetchCity("delhi");
    void fetchWeather("delhi");
    const autoRefresh = () => {
      if (
        document.visibilityState !== "visible" ||
        navigator.onLine === false ||
        previewing.current ||
        active.controller ||
        activeWeather.controller ||
        Date.now() - lastRefresh.current < 10 * 60_000
      )
        return;
      void reload(selectedCity.current, true);
    };
    const interval = setInterval(() => {
      setNow(Date.now() / 1000);
      autoRefresh();
    }, 60_000);
    const onVisible = () => {
      setNow(Date.now() / 1000);
      autoRefresh();
    };
    const onOnline = () => {
      if (
        document.visibilityState === "visible" &&
        !previewing.current &&
        !active.controller &&
        !activeWeather.controller
      )
        void reload(selectedCity.current, true);
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
      active.id++;
      active.controller?.abort();
      activeWeather.id++;
      activeWeather.controller?.abort();
    };
  }, [fetchCity, fetchWeather, reload]);
  function preview(value: number) {
    previewing.current = true;
    request.current.id++;
    request.current.controller?.abort();
    request.current.controller = null;
    weatherRequest.current.id++;
    weatherRequest.current.controller?.abort();
    weatherRequest.current.controller = null;
    setLoading(false);
    setWeatherLoading(false);
    setError("");
    setWeatherError("");
    setWeather(null);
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
  const staleWeather = Boolean(weather && now - weather.time > 7200);
  const usable =
    air && cityKey(air.city) === cityKey(city) && !stale ? air : null;
  const plan = usable ? makePlan(usable, profile, now) : [];
  const best = usable
    ? bestWindow(usable.hours, profile, now, cityInfo(city).timezone)
    : null;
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
    weather:
      weather && cityKey(weather.city) === cityKey(city) && !staleWeather
        ? weather
        : null,
    weatherLoading,
    weatherError: staleWeather
      ? "This weather estimate is over two hours old. Refresh for current conditions."
      : weatherError,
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
    refresh,
    preview,
    updateProfile,
    plan,
    best,
    hours,
    toggleDone,
  };
}
export type AirCareState = ReturnType<typeof useAirCare>;
