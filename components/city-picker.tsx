"use client";

import { useEffect, useRef, useState } from "react";
import { Check, LocateFixed, MapPin, Search } from "lucide-react";
import {
  CITIES,
  cityInfo,
  cityKey,
  type City,
  type PresetCity,
} from "../lib/air";
import { getDeviceLocation, searchLocations } from "../lib/location-search";
import { Modal } from "./aircare-ui";

const suggestions: PresetCity[] = [
  "delhi",
  "mumbai",
  "bengaluru",
  "chennai",
  "jaipur",
  "kolkata",
];
const aliases: Partial<Record<PresetCity, string>> = {
  delhi: "Delhi NCR New Delhi",
  bengaluru: "Bangalore",
  gurugram: "Gurgaon NCR",
  mumbai: "Bombay",
  chennai: "Madras",
  kolkata: "Calcutta",
  kochi: "Cochin",
};
function localMatches(query: string): City[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return suggestions;
  return (Object.keys(CITIES) as PresetCity[]).filter((id) => {
    const place = CITIES[id];
    const text =
      `${place.name} ${place.region} ${aliases[id] ?? ""}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function CityPicker({
  city,
  onChange,
}: {
  city: City;
  onChange: (city: City) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<City[]>(suggestions);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationFailure, setLocationFailure] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const locationRequest = useRef(0);
  const place = cityInfo(city);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => search.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);
  useEffect(
    () => () => {
      locationRequest.current++;
    },
    [],
  );
  useEffect(() => {
    if (!open || query.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void searchLocations(query, controller.signal)
        .then((matches) => {
          if (!controller.signal.aborted) {
            setResults(matches);
            setLoading(false);
          }
        })
        .catch((problem: unknown) => {
          if (!controller.signal.aborted) {
            setResults(localMatches(query));
            setError(
              problem instanceof Error
                ? problem.message
                : "City search is unavailable. Try again.",
            );
            setLoading(false);
          }
        });
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  function close() {
    locationRequest.current++;
    setLocating(false);
    setOpen(false);
  }
  function select(next: City) {
    close();
    onChange(next);
  }
  function openPicker() {
    setQuery("");
    setResults(suggestions);
    setLoading(false);
    setError("");
    setLocationFailure("");
    setOpen(true);
  }
  async function locate() {
    const id = ++locationRequest.current;
    setLocating(true);
    setLocationFailure("");
    try {
      const next = await getDeviceLocation(
        navigator.geolocation,
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      );
      if (id === locationRequest.current) select(next);
    } catch (problem: unknown) {
      if (id === locationRequest.current) {
        setLocationFailure(
          problem instanceof Error
            ? problem.message
            : "Unable to find your location. Search for your city instead.",
        );
        setLocating(false);
      }
    }
  }

  return (
    <>
      <button
        type="button"
        className="city-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Choose city. Current city: ${place.name}, ${place.region}`}
        onClick={openPicker}
      >
        <MapPin size={19} aria-hidden="true" />
        <span>
          <strong>{place.name}</strong>
          <small>Search worldwide · near me</small>
        </span>
        <Search size={17} aria-hidden="true" />
      </button>
      <Modal open={open} onClose={close} title="Find your location">
        <div className="city-picker">
          <p className="city-picker-intro">
            Search any city, or check the air and weather around you.
          </p>
          <label className="city-picker-label" htmlFor="city-search">
            Search city worldwide
          </label>
          <div className="city-picker-search">
            <Search size={18} aria-hidden="true" />
            <input
              ref={search}
              id="city-search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              maxLength={100}
              placeholder="Try Udaipur, London or Paris, France"
              value={query}
              onChange={(event) => {
                const value = event.target.value;
                setQuery(value);
                setError("");
                setResults(
                  value.trim().length < 2 ? localMatches(value.trim()) : [],
                );
                setLoading(value.trim().length >= 2);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  list.current?.querySelector("button")?.focus();
                } else if (
                  event.key === "Enter" &&
                  results.length === 1 &&
                  !loading
                ) {
                  event.preventDefault();
                  select(results[0]);
                }
              }}
              aria-describedby="city-search-count"
            />
          </div>
          <p id="city-search-count" className="city-picker-count" role="status">
            {loading
              ? "Searching worldwide…"
              : query.trim().length >= 2
                ? `${results.length} matching locations`
                : "Popular places · type at least 2 characters to search worldwide"}
          </p>
          {error && (
            <p className="city-picker-error" role="alert">
              {error}
            </p>
          )}
          {!!results.length && (
            <ul
              ref={list}
              className="city-picker-list"
              aria-label="Matching locations"
            >
              {results.map((result, index) => {
                const item = cityInfo(result);
                const selected = cityKey(result) === cityKey(city);
                return (
                  <li key={`${cityKey(result)}-${index}`}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => select(result)}
                      onKeyDown={(event) => {
                        const buttons =
                          list.current?.querySelectorAll<HTMLButtonElement>(
                            "button",
                          );
                        if (!buttons) return;
                        if (event.key === "ArrowDown") {
                          event.preventDefault();
                          buttons[(index + 1) % buttons.length]?.focus();
                        }
                        if (event.key === "ArrowUp") {
                          event.preventDefault();
                          if (index === 0) search.current?.focus();
                          else buttons[index - 1]?.focus();
                        }
                      }}
                    >
                      <span>
                        <strong>{item.name}</strong>
                        <small>
                          {item.region || "Location"}
                          {typeof result === "string" ? ", India" : ""}
                        </small>
                      </span>
                      {selected && <Check size={19} aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {!results.length && !loading && !error && (
            <p className="city-picker-empty">
              No matching locations. Try another spelling or add a country, for
              example “Paris, France”.
            </p>
          )}
          <div className="city-picker-nearby">
            <p id="location-privacy">
              Your approximate coordinates are sent to Open-Meteo for air and
              weather data. They are not saved by AirCare.
            </p>
            <button
              type="button"
              className="city-location-button"
              onClick={() => void locate()}
              disabled={locating}
              aria-describedby="location-privacy"
            >
              <LocateFixed size={19} aria-hidden="true" />
              {locating ? "Finding your location…" : "Use my location"}
            </button>
            {locationFailure && (
              <p className="city-picker-error" role="alert">
                {locationFailure}
              </p>
            )}
          </div>
          <p className="city-picker-note">
            Air quality is a regional model estimate, not a measurement at your
            exact address. City search uses Open-Meteo / GeoNames.
          </p>
        </div>
      </Modal>
    </>
  );
}
