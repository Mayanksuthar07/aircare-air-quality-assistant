"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, MapPin, Search } from "lucide-react";
import { CITIES, type City } from "../lib/air";
import { Modal } from "./aircare-ui";

const aliases: Partial<Record<City, string>> = {
  delhi: "Delhi NCR New Delhi",
  bengaluru: "Bangalore",
  gurugram: "Gurgaon NCR",
  noida: "NCR",
  ghaziabad: "NCR",
  faridabad: "NCR",
  mumbai: "Bombay",
  chennai: "Madras",
  kolkata: "Calcutta",
  kochi: "Cochin",
  thiruvananthapuram: "Trivandrum",
  varanasi: "Banaras Benares Kashi",
  visakhapatnam: "Vizag",
};
const cities = (Object.keys(CITIES) as City[]).sort((a, b) =>
  CITIES[a].name.localeCompare(CITIES[b].name, "en-IN"),
);

export function CityPicker({
  city,
  onChange,
}: {
  city: City;
  onChange: (city: City) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const words = query
    .trim()
    .toLocaleLowerCase("en-IN")
    .split(/\s+/)
    .filter(Boolean);
  const matches = cities.filter((id) => {
    const place = CITIES[id];
    const text =
      `${place.name} ${place.region} ${aliases[id] ?? ""}`.toLocaleLowerCase(
        "en-IN",
      );
    return words.every((word) => text.includes(word));
  });

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => search.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  function select(id: City) {
    setOpen(false);
    onChange(id);
  }

  return (
    <>
      <button
        type="button"
        className="city-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Choose city. Current city: ${CITIES[city].name}, ${CITIES[city].region}`}
        onClick={() => {
          setQuery("");
          setOpen(true);
        }}
      >
        <MapPin size={19} aria-hidden="true" />
        <span>
          <strong>{CITIES[city].name}</strong>
          <small>{CITIES[city].region}</small>
        </span>
        <ChevronDown size={17} aria-hidden="true" />
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Choose your city"
      >
        <div className="city-picker">
          <p className="city-picker-intro">
            Find your city for local air-quality estimates.
          </p>
          <label className="city-picker-label" htmlFor="city-search">
            Search by city or state
          </label>
          <div className="city-picker-search">
            <Search size={18} aria-hidden="true" />
            <input
              ref={search}
              id="city-search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Try Noida, Pune or Kerala"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  list.current?.querySelector("button")?.focus();
                } else if (event.key === "Enter" && matches.length === 1) {
                  event.preventDefault();
                  select(matches[0]);
                }
              }}
              aria-describedby="city-search-count"
            />
          </div>
          <p id="city-search-count" className="city-picker-count" role="status">
            {matches.length} of {cities.length} cities
          </p>
          {matches.length ? (
            <ul
              ref={list}
              className="city-picker-list"
              aria-label="Available cities"
            >
              {matches.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    aria-pressed={id === city}
                    onClick={() => select(id)}
                  >
                    <span>
                      <strong>{CITIES[id].name}</strong>
                      <small>{CITIES[id].region}</small>
                    </span>
                    {id === city && <Check size={19} aria-hidden="true" />}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="city-picker-empty">
              <p>No matching cities. Try another city or state.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  search.current?.focus();
                }}
              >
                Show all cities
              </button>
            </div>
          )}
          <p className="city-picker-note">
            City-level estimates. No location permission needed.
          </p>
        </div>
      </Modal>
    </>
  );
}
