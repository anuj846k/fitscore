"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Arrow, pillPrimary } from "@/components/ui";
import { MAX_AGE, MIN_AGE, type Sex } from "@/lib/score/levels";
import { PLANS, type PlanId } from "@/lib/score/plans";
import { startPlan, useSaved } from "@/lib/store";

const choice = (active: boolean) =>
  `flex cursor-pointer flex-col rounded-[20px] border p-3 sm:p-5 text-left motion-safe:transition-[border-color] ${
    active ? "border-accent bg-accent text-on-accent" : "border-line bg-card hover:border-muted"
  }`;

export function StartForm({ initialPlan }: { initialPlan?: PlanId }) {
  const router = useRouter();
  const saved = useSaved();
  const [plan, setPlan] = useState<PlanId | null>(null);
  const [age, setAge] = useState<string | null>(null);
  const [sex, setSex] = useState<Sex | null>(null);
  const [error, setError] = useState("");
  // True only while moving to the first exercise; it resets by itself, also when coming back.
  const [sending, startSending] = useTransition();

  // Fill in what was chosen last time, without overwriting what the person types now.
  const chosenPlan = plan ?? initialPlan ?? saved?.plan ?? "home";
  const ageText = age ?? (saved?.profile ? String(saved.profile.age) : "");
  const chosenSex = sex ?? saved?.profile?.sex ?? null;

  const ageNumber = Number(ageText);
  const ageOk = Number.isInteger(ageNumber) && ageNumber >= MIN_AGE && ageNumber <= MAX_AGE;
  const ageError = `Type an age from ${MIN_AGE} to ${MAX_AGE}, in whole years.`;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ageOk) return setError(ageError);
    if (!chosenSex) return setError("Choose the chart to compare you with.");
    startPlan(chosenPlan, { age: ageNumber, sex: chosenSex });
    startSending(() => router.push(`/start/${PLANS[chosenPlan].steps[0]}`));
  }

  return (
    <form onSubmit={submit} noValidate className="mt-5 max-w-[720px]">
      <fieldset>
        <legend className="text-xl font-extrabold">Where are you doing it?</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
          {Object.values(PLANS).map((p) => (
            <button key={p.id} type="button" aria-pressed={chosenPlan === p.id} onClick={() => setPlan(p.id)} className={choice(chosenPlan === p.id)}>
              <span className="text-2xl font-black">{p.name}</span>
              <span className={`mt-1 text-sm font-semibold ${chosenPlan === p.id ? "" : "text-muted"}`}>{p.minutes}</span>
              <span className={`mt-2 text-sm ${chosenPlan === p.id ? "text-on-accent-muted" : "text-muted"}`}>{p.needs}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="age" className="block text-xl font-extrabold">
            Your age
          </label>
          <input
            id="age"
            inputMode="numeric"
            autoComplete="off"
            value={ageText}
            onChange={(e) => {
              setAge(e.target.value.replace(/\D/g, "").slice(0, 2));
              setError("");
            }}
            onBlur={() => ageText && !ageOk && setError(ageError)}
            aria-invalid={!!ageText && !ageOk}
            aria-describedby="start-error"
            className="mt-3 min-h-12 w-full rounded-full border border-line bg-card px-5 text-lg text-text aria-[invalid=true]:border-poor"
            placeholder="34"
          />
        </div>
        <fieldset>
          <legend className="text-xl font-extrabold">Compare me with</legend>
          <div className="mt-3 flex gap-2">
            {(["man", "woman"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={chosenSex === s}
                onClick={() => {
                  setSex(s);
                  setError("");
                }}
                className={`min-h-12 flex-1 cursor-pointer rounded-full px-5 font-semibold ${
                  chosenSex === s ? "bg-accent text-on-accent" : "bg-raised text-text hover:bg-line"
                }`}
              >
                {s === "man" ? "Men" : "Women"}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="mt-3 text-sm text-muted">
        The charts are by age and sex. Women&apos;s push-ups are rated from the knees, because the chart is made that way.
      </p>

      <p id="start-error" className="mt-3 text-poor empty:hidden" role="alert">
        {error}
      </p>
      <button type="submit" disabled={sending} className={`${pillPrimary} mt-5 w-full sm:w-auto`}>
        {sending ? "Starting…" : "Start the " + PLANS[chosenPlan].name.toLowerCase() + " round"} <Arrow />
      </button>
      <p className="mt-3 text-sm text-muted">Your answers and results stay on this device.</p>
    </form>
  );
}
