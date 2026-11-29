"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { RotateCcw, RotateCw, Wind } from "lucide-react";

const BUILDINGS = [
  { x: 34, y: 32, w: 38, d: 32, h: 70, tone: "mint" },
  { x: 90, y: 28, w: 42, d: 37, h: 112, tone: "blue" },
  { x: 150, y: 34, w: 34, d: 28, h: 54, tone: "mint" },
  { x: 200, y: 45, w: 29, d: 37, h: 84, tone: "blue" },
  { x: 35, y: 112, w: 36, d: 41, h: 45, tone: "blue" },
  { x: 99, y: 115, w: 48, d: 43, h: 82, tone: "mint" },
  { x: 170, y: 122, w: 41, d: 35, h: 61, tone: "blue" },
];

/** A decorative city illustration. Its particles do not represent measured air data. */
export function AirScene({ motion }: { motion: boolean }) {
  const scene = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);
  const drag = useRef<{ x: number; angle: number; pointer: number } | null>(
    null,
  );
  const liveAngle = useRef(0);
  const [angle, setAngle] = useState(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotion.current = media.matches;
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const clearTilt = () => {
    scene.current?.style.setProperty("--scene-tilt-x", "0deg");
    scene.current?.style.setProperty("--scene-tilt-y", "0deg");
  };

  const rotate = (next: number) => {
    liveAngle.current = next;
    setAngle(next);
    scene.current?.style.setProperty("--scene-angle", `${next}deg`);
    clearTilt();
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current) {
      liveAngle.current =
        drag.current.angle + (event.clientX - drag.current.x) * 0.65;
      scene.current?.style.setProperty(
        "--scene-angle",
        `${liveAngle.current}deg`,
      );
      return;
    }
    if (!motion || reducedMotion.current || event.pointerType !== "mouse")
      return;
    const bounds = event.currentTarget.getBoundingClientRect();
    scene.current?.style.setProperty(
      "--scene-tilt-x",
      `${((event.clientY - bounds.top) / bounds.height) * 10 - 5}deg`,
    );
    scene.current?.style.setProperty(
      "--scene-tilt-y",
      `${((event.clientX - bounds.left) / bounds.width) * 12 - 6}deg`,
    );
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.pointer !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    setAngle(liveAngle.current);
    clearTilt();
  };

  return (
    <section
      id="air-scene"
      className="air-scene"
      aria-labelledby="air-scene-title"
      data-scene-motion={motion ? "on" : "off"}
    >
      <div className="air-scene__heading">
        <span className="air-scene__eyebrow">
          <Wind size={15} aria-hidden="true" /> Interactive city · illustration
        </span>
        <span className="air-scene__badge">3D</span>
      </div>
      <div
        className="air-scene__window"
        ref={scene}
        data-dragging={dragging ? "true" : "false"}
        style={{ "--scene-angle": `${angle}deg` } as CSSProperties}
        onPointerMove={move}
        onPointerLeave={() => {
          if (!drag.current) clearTilt();
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          drag.current = {
            x: event.clientX,
            angle: liveAngle.current,
            pointer: event.pointerId,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
          clearTilt();
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        aria-label="Decorative three-dimensional city. Drag to turn, or use the rotation buttons below."
      >
        <div className="air-scene__aura" aria-hidden="true" />
        <div className="air-scene__atmosphere" aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => (
            <i
              key={index}
              style={
                {
                  "--star-x": `${8 + ((index * 31) % 84)}%`,
                  "--star-y": `${15 + ((index * 23) % 69)}%`,
                  "--star-delay": `${index * -0.65}s`,
                } as CSSProperties
              }
            />
          ))}
          <span className="air-scene__streak air-scene__streak--one" />
          <span className="air-scene__streak air-scene__streak--two" />
          <span className="air-scene__streak air-scene__streak--three" />
        </div>
        <div className="air-scene__position" aria-hidden="true">
          <div className="air-scene__camera">
            <div className="air-scene__float">
              <div className="air-scene__ground">
                <div className="air-scene__road air-scene__road--horizontal" />
                <div className="air-scene__road air-scene__road--vertical" />
                <span className="air-scene__park air-scene__park--one" />
                <span className="air-scene__park air-scene__park--two" />
                {BUILDINGS.map((building, index) => (
                  <div
                    className={`air-scene__building air-scene__building--${building.tone}`}
                    key={index}
                    style={
                      {
                        "--bx": `${building.x}px`,
                        "--by": `${building.y}px`,
                        "--bw": `${building.w}px`,
                        "--bd": `${building.d}px`,
                        "--bh": `${building.h}px`,
                      } as CSSProperties
                    }
                  >
                    <span className="air-scene__face air-scene__face--front" />
                    <span className="air-scene__face air-scene__face--back" />
                    <span className="air-scene__face air-scene__face--left" />
                    <span className="air-scene__face air-scene__face--right" />
                    <span className="air-scene__roof" />
                  </div>
                ))}
              </div>
              <div className="air-scene__orbit air-scene__orbit--one">
                <i />
                <i />
                <i />
              </div>
              <div className="air-scene__orbit air-scene__orbit--two">
                <i />
                <i />
                <i />
              </div>
              <div className="air-scene__orbit air-scene__orbit--three">
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="air-scene__footer">
        <div className="air-scene__caption">
          <h2 id="air-scene-title">A city in motion.</h2>
          <p>Drag to explore</p>
        </div>
        <div
          className="air-scene__controls"
          aria-label="City illustration controls"
        >
          <button
            type="button"
            onClick={() => rotate(liveAngle.current + 45)}
            aria-label="Rotate city scene 45 degrees"
          >
            <RotateCw size={15} aria-hidden="true" /> <span>Rotate scene</span>
          </button>
          <button
            type="button"
            className="air-scene__reset"
            onClick={() => rotate(0)}
            aria-label="Reset city view"
            title="Reset view"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
