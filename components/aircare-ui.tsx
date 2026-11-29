"use client";
import { useEffect, useRef, type ReactNode } from "react";
import {
  Wind,
  X,
  ChevronDown,
  SlidersHorizontal,
  ShieldCheck,
} from "lucide-react";
import { CITIES, type City, type Profile } from "../lib/air";

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <Wind size={25} strokeWidth={2.2} />
      </span>
      <span>
        air<span>care</span>
        <i>.</i>
      </span>
    </span>
  );
}
export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "wide" : ""}`}
      aria-label={title}
      onCancel={onClose}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="modal-heading">
        <h2>{title}</h2>
        <button
          className="round-button"
          onClick={onClose}
          aria-label={`Close ${title}`}
        >
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function CitySelect({
  city,
  onChange,
  id = "city",
  label = "Choose your city",
  exclude,
}: {
  city: City;
  onChange: (city: City) => void;
  id?: string;
  label?: string;
  exclude?: City;
}) {
  return (
    <div className="select-wrap">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={city}
        onChange={(e) => onChange(e.target.value as City)}
      >
        {Object.entries(CITIES)
          .filter(([key]) => key !== exclude)
          .map(([key, item]) => (
            <option key={key} value={key}>
              {item.name}
            </option>
          ))}
      </select>
      <ChevronDown size={16} />
    </div>
  );
}
export function Preferences({
  profile,
  onChange,
  onClose,
}: {
  profile: Profile;
  onChange: (profile: Profile) => void;
  onClose: () => void;
}) {
  return (
    <div className="preferences">
      <p>
        A few details make your recommendations more useful. Your changes apply
        instantly.
      </p>
      <label className="care-toggle">
        <span>
          <ShieldCheck size={20} />
          <span>
            Extra care for my household
            <small>
              For children, older adults, or anyone sensitive to pollution.
            </small>
          </span>
        </span>
        <input
          type="checkbox"
          checked={profile.sensitive}
          onChange={(e) =>
            onChange({ ...profile, sensitive: e.target.checked })
          }
        />
      </label>
      <label className="field-label" htmlFor="commute">
        How do you get around?
      </label>
      <div className="select-wrap">
        <select
          id="commute"
          value={profile.commute}
          onChange={(e) =>
            onChange({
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
        <ChevronDown size={16} />
      </div>
      <label className="field-label" htmlFor="budget">
        What works for your budget?
      </label>
      <div className="select-wrap">
        <select
          id="budget"
          value={profile.budget}
          onChange={(e) =>
            onChange({
              ...profile,
              budget: e.target.value as Profile["budget"],
            })
          }
        >
          <option value="free">No-cost changes first</option>
          <option value="moderate">Some room for essentials</option>
          <option value="flexible">Flexible for air filtration</option>
        </select>
        <ChevronDown size={16} />
      </div>
      <label className="field-label" htmlFor="time">
        When do you prefer to go outside?
      </label>
      <div className="select-wrap">
        <select
          id="time"
          value={profile.time}
          onChange={(e) =>
            onChange({ ...profile, time: e.target.value as Profile["time"] })
          }
        >
          <option value="any">Anytime · 6 AM–9 PM</option>
          <option value="morning">Morning · 6 AM–12 PM</option>
          <option value="afternoon">Afternoon · 12–5 PM</option>
          <option value="evening">Evening · 5–9 PM</option>
        </select>
        <ChevronDown size={16} />
      </div>
      <div className="privacy-line">
        <ShieldCheck size={16} />
        <p>
          No account needed. These preferences stay in this page unless you ask
          the assistant.
        </p>
      </div>
      <button className="button primary full" onClick={onClose}>
        All set
      </button>
    </div>
  );
}
export function CalmLandscape() {
  return (
    <svg className="landscape" viewBox="0 0 650 350" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="1" y2="1">
          <stop stopColor="#deede7" />
          <stop offset="1" stopColor="#c2e0dc" />
        </linearGradient>
        <linearGradient id="hill" x2="0" y2="1">
          <stop stopColor="#9cbe9e" />
          <stop offset="1" stopColor="#638977" />
        </linearGradient>
      </defs>
      <rect width="650" height="350" rx="30" fill="url(#sky)" />
      <circle cx="505" cy="83" r="46" fill="#f5efba" />
      <path d="M0 238Q150 92 325 224T650 183V350H0" fill="#c6d7b3" />
      <path d="M0 300Q172 190 327 267T650 214V350H0" fill="url(#hill)" />
      <path
        d="M380 350Q375 300 450 285T530 239"
        stroke="#e6e9c8"
        strokeWidth="22"
        fill="none"
      />
      <g fill="#eaf2ed" opacity=".8">
        <rect x="80" y="70" width="99" height="12" rx="6" />
        <rect x="110" y="59" width="55" height="18" rx="9" />
        <rect x="325" y="111" width="75" height="10" rx="5" />
      </g>
      <g fill="#477967">
        <path d="M560 278v-67h5v67z" />
        <ellipse cx="562" cy="207" rx="20" ry="37" />
        <path d="M601 270v-45h4v45z" />
        <ellipse cx="603" cy="224" rx="13" ry="25" />
      </g>
      <g stroke="#709582" strokeWidth="2" fill="none">
        <path d="M260 98q7-9 14 0m0 0q7-9 14 0M228 116q5-6 10 0m0 0q5-6 10 0" />
      </g>
    </svg>
  );
}
export function CustomizeButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="button subtle" onClick={onClick}>
      <SlidersHorizontal size={17} />
      Personalize
    </button>
  );
}
