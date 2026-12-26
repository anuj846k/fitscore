"use client";

import { useState, type FormEvent } from "react";
import { Arrow, pillPrimary } from "@/components/ui";
import type { Result } from "@/lib/score/plans";

/** The camera cannot judge a run, so the person types the time from the treadmill screen. */
export function CardioForm({ onSave, last }: { onSave: (result: Result) => void; last: boolean }) {
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const [error, setError] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const m = Number(minutes || "0");
    const s = Number(seconds || "0");
    const total = m * 60 + s;
    if (!Number.isInteger(m) || !Number.isInteger(s) || s > 59 || total <= 0) {
      return setError("Type the time from the treadmill screen: minutes, and seconds from 0 to 59.");
    }
    if (total < 300 || total > 3600) return setError("That time looks wrong for 1.5 miles. Check the treadmill screen.");
    onSave({ metric: "run", value: total, method: "typed" });
  }

  const box = "min-h-12 w-full rounded-full border border-line bg-card px-5 text-lg text-text aria-[invalid=true]:border-poor";

  return (
    <form onSubmit={submit} noValidate className="max-w-[640px]">
      <p className="text-muted">
        Set the incline to 1%. Stop at 1.5 miles (2.4 km), then type the time shown on the treadmill screen.
      </p>

      <fieldset className="mt-6">
        <legend className="text-xl font-extrabold">Your time</legend>
        <div className="mt-3 grid max-w-[360px] grid-cols-2 gap-3">
          <div>
            <label htmlFor="minutes" className="text-sm font-semibold">
              Minutes
            </label>
            <input id="minutes" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, "").slice(0, 2))} aria-invalid={!!error} aria-describedby="cardio-error" className={`${box} mt-2`} placeholder="12" />
          </div>
          <div>
            <label htmlFor="seconds" className="text-sm font-semibold">
              Seconds
            </label>
            <input id="seconds" inputMode="numeric" value={seconds} onChange={(e) => setSeconds(e.target.value.replace(/\D/g, "").slice(0, 2))} aria-invalid={!!error} aria-describedby="cardio-error" className={`${box} mt-2`} placeholder="40" />
          </div>
        </div>
      </fieldset>

      <p id="cardio-error" className="mt-4 min-h-6 text-poor" role="alert">
        {error}
      </p>
      <button type="submit" className={`${pillPrimary} mt-2 w-full sm:w-auto`}>
        Save and {last ? "see my FitScore" : "continue"} <Arrow />
      </button>
    </form>
  );
}
