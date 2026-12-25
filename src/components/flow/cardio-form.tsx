"use client";

import { useState, type FormEvent } from "react";
import { Arrow, pillPrimary } from "@/components/ui";
import type { Result } from "@/lib/score/plans";

const OPTIONS = [
  { id: "run", name: "Treadmill run", distance: "1.5 miles (2.4 km)", tip: "Set the incline to 1%. Run 1.5 miles as fast as you can." },
  { id: "row", name: "Rowing machine", distance: "500 metres", tip: "Set the damper to 4 or 5. Row 500 metres as fast as you can." },
] as const;

/** The camera cannot judge a run or a row, so the person types the time from the machine screen. */
export function CardioForm({ onSave, last }: { onSave: (result: Result) => void; last: boolean }) {
  const [kind, setKind] = useState<"run" | "row">("run");
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const [error, setError] = useState("");
  const option = OPTIONS.find((o) => o.id === kind)!;

  function submit(e: FormEvent) {
    e.preventDefault();
    const m = Number(minutes || "0");
    const s = Number(seconds || "0");
    const total = m * 60 + s;
    if (!Number.isInteger(m) || !Number.isInteger(s) || s > 59 || total <= 0) {
      return setError("Type the time from the machine screen: minutes, and seconds from 0 to 59.");
    }
    if (kind === "run" ? total < 300 || total > 3600 : total < 60 || total > 600) {
      return setError(
        kind === "run" ? "That time looks wrong for 1.5 miles. Check the machine screen." : "That time looks wrong for 500 metres. Check the machine screen.",
      );
    }
    onSave({ metric: kind, value: total, method: "typed" });
  }

  const box = "min-h-12 w-full rounded-full border border-line bg-card px-5 text-lg text-text aria-[invalid=true]:border-poor";

  return (
    <form onSubmit={submit} noValidate className="max-w-[640px]">
      <fieldset>
        <legend className="text-xl font-extrabold">Choose one</legend>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={kind === o.id}
              onClick={() => {
                setKind(o.id);
                setError("");
              }}
              className={`flex cursor-pointer flex-col rounded-[20px] border p-3 sm:p-5 text-left transition-colors ${
                kind === o.id ? "border-accent bg-accent text-on-accent" : "border-line bg-card hover:border-muted"
              }`}
            >
              <span className="text-xl font-black">{o.name}</span>
              <span className={`mt-1 text-sm ${kind === o.id ? "text-on-accent-muted" : "text-muted"}`}>{o.distance}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <p className="mt-6 text-muted">{option.tip} When you finish, type the time shown on the machine screen.</p>

      <fieldset className="mt-6">
        <legend className="text-xl font-extrabold">Your time</legend>
        <div className="mt-3 grid max-w-[360px] grid-cols-2 gap-3">
          <div>
            <label htmlFor="minutes" className="text-sm font-semibold">
              Minutes
            </label>
            <input id="minutes" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, "").slice(0, 2))} aria-invalid={!!error} aria-describedby="cardio-error" className={`${box} mt-2`} placeholder={kind === "run" ? "12" : "1"} />
          </div>
          <div>
            <label htmlFor="seconds" className="text-sm font-semibold">
              Seconds
            </label>
            <input id="seconds" inputMode="numeric" value={seconds} onChange={(e) => setSeconds(e.target.value.replace(/\D/g, "").slice(0, 2))} aria-invalid={!!error} aria-describedby="cardio-error" className={`${box} mt-2`} placeholder={kind === "run" ? "40" : "52"} />
          </div>
        </div>
      </fieldset>

      <p id="cardio-error" className="mt-4 min-h-6 text-poor" role="alert">
        {error}
      </p>
      <button type="submit" className={`${pillPrimary} mt-2 w-full sm:w-auto`}>
        Save and {last ? "see my FitScore" : "continue"} <Arrow />
      </button>
      <p className="mt-4 text-sm text-muted">Stop if you feel pain, chest pressure or dizziness.</p>
    </form>
  );
}
