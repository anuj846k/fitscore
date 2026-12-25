import { LogoMark } from "@/components/logo";
import { RatingBar, type Rating } from "@/components/ui";

const report: { label: string; rating: Rating; fill: number }[] = [
  { label: "Push-ups", rating: "Good", fill: 62 },
  { label: "Chair stands", rating: "Very good", fill: 78 },
  { label: "Plank", rating: "Fair", fill: 40 },
];

const nextGoals = [
  { what: "Push-ups: 4 more for Very good", note: "18 now, 22 is the next band", points: "+16 pts" },
  { what: "Chair stands: 3 more for Excellent", note: "21 now, 24 is the next band", points: "+20 pts" },
];

const tabs = ["Score", "Exercises", "Goals", "History"];

/** Static picture of the results screen. The numbers are an example. */
export function PhoneMock() {
  return (
    <div
      role="img"
      aria-label="Example results screen: FitScore 52, rated Good for men aged 30 to 39"
      className="mx-auto w-full max-w-[320px] rounded-[44px] border border-line bg-black p-2.5"
    >
      <div className="overflow-hidden rounded-[36px] bg-bg px-4 pt-3 pb-2">
        <div className="flex items-center justify-between text-[10px] font-semibold">
          <span>9:41</span>
          <span className="h-5 w-20 rounded-full bg-black" />
          <span className="h-2 w-4 rounded-sm bg-text" />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold">
            <LogoMark size={16} /> FitScore
          </span>
          <span className="flex items-center gap-1.5">
            <span className="rounded-full bg-raised px-2 py-0.5 text-[9px] text-muted">Men 30–39</span>
            <span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-[8px] font-bold text-on-accent">
              AK
            </span>
          </span>
        </div>

        <div className="relative mx-auto mt-3 w-[190px]">
          <svg viewBox="0 0 200 110" className="w-full" aria-hidden="true">
            <path d="M20 100 A80 80 0 0 1 60 31" stroke="#f87171" strokeWidth="12" fill="none" strokeLinecap="round" />
            <path d="M66 27 A80 80 0 0 1 134 27" stroke="#fbbf24" strokeWidth="12" fill="none" />
            <path d="M140 31 A80 80 0 0 1 180 100" stroke="#4ade80" strokeWidth="12" fill="none" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-x-0 top-9 text-center">
            <p className="font-display text-5xl leading-none font-black tracking-tight tabular-nums">52</p>
            <p className="mt-1 text-[10px] font-bold tracking-[0.25em] text-good">GOOD</p>
          </div>
          <div className="flex justify-between px-1 text-[8px] text-muted tabular-nums">
            <span>0</span>
            <span>100</span>
          </div>
        </div>
        <p className="mx-auto mt-2 w-fit rounded-full bg-accent px-3 py-1 text-[10px] font-bold text-on-accent">
          Good for men 30–39
        </p>
        <p className="mt-1 text-center text-[9px] text-muted">Home round, 18 push-ups</p>

        <div className="mt-4 flex items-baseline justify-between">
          <p className="text-[11px] font-bold">Your fitness report</p>
          <p className="text-[9px] text-muted">3 exercises</p>
        </div>
        <div className="mt-2 space-y-3 rounded-2xl bg-card p-3">
          {report.map((row) => (
            <RatingBar key={row.label} {...row} />
          ))}
        </div>

        <p className="mt-4 text-[11px] font-bold">Your next goals</p>
        <ul className="mt-2 space-y-2">
          {nextGoals.map((goal) => (
            <li key={goal.what} className="flex items-center gap-2 rounded-xl bg-card p-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-raised text-[10px] text-good">↑</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold">{goal.what}</span>
                <span className="block text-[9px] text-muted">{goal.note}</span>
              </span>
              <span className="text-[10px] font-bold text-good tabular-nums">{goal.points}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 grid grid-cols-4 border-t border-line pt-2 text-center text-[9px] text-muted">
          {tabs.map((tab, i) => (
            <span key={tab} className={i === 0 ? "font-bold text-accent" : ""}>
              {tab}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
