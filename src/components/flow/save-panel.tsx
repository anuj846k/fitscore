"use client";

import { useState, type FormEvent } from "react";
import { toggle } from "@/components/camera/camera-copy";
import { Arrow, pillLight } from "@/components/ui";
import { formatSeconds } from "@/lib/pose/exercises/types";

type Props = {
  live: number;
  unit: "reps" | "seconds";
  last: boolean;
  onSave: (value: number, method: "camera" | "typed") => void;
};

/** Saves the camera count, or a number the person types in when the camera could not be used. */
export function SavePanel({ live, unit, last, onSave }: Props) {
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const next = last ? "see my FitScore" : "continue";
  const shown = unit === "seconds" ? formatSeconds(live * 1000) : String(live);

  function submitTyped(e: FormEvent) {
    e.preventDefault();
    const value = parseTyped(text, unit);
    if (value === null) {
      setError(unit === "seconds" ? "Type the time as minutes:seconds, like 1:12." : "Type a whole number, like 18.");
      return;
    }
    onSave(value, "typed");
  }

  return (
    <div className="rounded-[20px] border border-line bg-card p-5">
      {/* Nothing counted yet: saving now would give the lowest score by mistake. */}
      <button
        type="button"
        onClick={() => onSave(live, "camera")}
        disabled={live === 0}
        className={`${pillLight} w-full disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {live === 0 ? (unit === "seconds" ? "No hold timed yet" : "Nothing counted yet") : <>Save {shown} and {next} <Arrow /></>}
      </button>
      {live === 0 && (
        <p className="mt-2 text-sm text-muted">
          Start the camera or use a recorded video. If the camera cannot see you, type your result in.
        </p>
      )}

      {typing ? (
        <form onSubmit={submitTyped} noValidate className="mt-4">
          <label htmlFor="typed" className="block text-sm font-semibold">
            {unit === "seconds" ? "Your time (minutes:seconds)" : "Your count"}
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="typed"
              inputMode={unit === "seconds" ? "text" : "numeric"}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError("");
              }}
              aria-invalid={!!error}
              aria-describedby="typed-error"
              placeholder={unit === "seconds" ? "1:12" : "18"}
              className="min-h-11 w-full min-w-0 rounded-full border border-line bg-bg px-4 text-text aria-[invalid=true]:border-poor"
            />
            <button type="submit" className={toggle(true)}>
              Save
            </button>
          </div>
          <p id="typed-error" className="mt-2 min-h-5 text-sm text-poor" role="alert">
            {error}
          </p>
          <p className="text-sm text-muted">Typed results are marked as typed on your score card.</p>
        </form>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={toggle(false)} onClick={() => setTyping(true)}>
            Type it in instead
          </button>
        </div>
      )}
    </div>
  );
}

/** Whole reps, or "m:ss" / plain seconds for times. Returns null when it cannot be read. */
export function parseTyped(text: string, unit: "reps" | "seconds"): number | null {
  const t = text.trim();
  if (unit === "reps") {
    if (!/^\d{1,3}$/.test(t)) return null;
    return Number(t);
  }
  const m = t.match(/^(\d{1,2}):([0-5]\d)$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  if (/^\d{1,4}$/.test(t)) return Number(t);
  return null;
}
