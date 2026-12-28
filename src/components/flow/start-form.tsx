"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { preloadPoseModel } from "@/components/camera/load-pose-model";
import { LanguageSelect } from "@/components/language-select";
import { DOCTOR_RULE, STOP_RULE } from "@/components/safety";
import { Arrow, pillPrimary, PlanIcon } from "@/components/ui";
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

  useEffect(preloadPoseModel, []);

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
    if (!chosenSex) return setError("Choose man or woman, so we can pick your chart.");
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
              <span className="flex items-center gap-2 text-2xl font-black">
                <PlanIcon plan={p.id} />
                {p.name}
              </span>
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
          <legend className="text-xl font-extrabold">Your sex</legend>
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
                {s === "man" ? "Man" : "Woman"}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="mt-3 text-sm text-muted">
        Your age and sex pick the right chart for your score. The women&apos;s push-up chart is for push-ups from the knees.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="language" className="block text-xl font-extrabold">
            Your coach speaks
          </label>
          <LanguageSelect id="language" className="mt-3 flex min-h-12 w-full" />
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">The coach counts and corrects you in this language, out loud and on the screen.</p>

      <div className="mt-5 rounded-[20px] border border-line bg-card p-4 sm:p-5">
        <h2 className="font-extrabold">Before you start</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>{DOCTOR_RULE}</li>
          <li>Warm up, and clear some space around you.</li>
          <li>{STOP_RULE}</li>
        </ul>
      </div>

      <p id="start-error" className="mt-3 text-poor empty:hidden" role="alert">
        {error}
      </p>
      <button type="submit" disabled={sending} className={`${pillPrimary} mt-5 w-full sm:w-auto`}>
        {sending ? "Starting…" : "Start the " + PLANS[chosenPlan].name.toLowerCase() + " round"} <Arrow />
      </button>
      <p className="mt-3 max-w-[60ch] text-sm text-muted">
        By starting, you confirm that you are well enough to exercise, and you do it at your own risk. FitScore is not medical advice.{" "}
        <Link href="/disclaimer" className="underline underline-offset-4 hover:text-text">
          Read the full disclaimer
        </Link>
        . Your answers and results stay on this device, unless you ask the coach about your result at the end.
      </p>
    </form>
  );
}
