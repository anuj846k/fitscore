export const container = "mx-auto w-full max-w-[1040px] px-5 sm:px-8";

export const pillPrimary =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-6 text-[15px] font-bold text-on-accent transition-[background-color,transform] duration-150 hover:bg-accent-hover active:translate-y-px";

export const pillDark =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-on-accent px-6 text-[15px] font-bold text-accent transition-[background-color,transform] duration-150 hover:bg-raised active:translate-y-px";

export const pillLight =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-text px-6 text-[15px] font-bold text-bg transition-[background-color,transform] duration-150 hover:bg-white active:translate-y-px";

export function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A house for the home round, a dumbbell for the gym round. */
export function PlanIcon({ plan }: { plan: "home" | "gym" }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={plan === "home" ? "M3 11l9-8 9 8M5.5 9v11.5h13V9M10 20.5v-6h4v6" : "M7 6v12M17 6v12M3 9v6M21 9v6M7 12h10"} />
    </svg>
  );
}

/** Starts the sound, or stops it when it is on. */
export function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4z" />
      {on ? <path d="M17 9l4 6M21 9l-4 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
    </svg>
  );
}

export function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  );
}

export function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export type Rating = "Excellent" | "Very good" | "Good" | "Fair" | "Poor" | "Needs work";

const ratingColor: Record<Rating, string> = {
  Excellent: "text-good",
  "Very good": "text-good",
  Good: "text-good",
  Fair: "text-fair",
  Poor: "text-poor",
  "Needs work": "text-poor",
};

const ratingBar: Record<Rating, string> = {
  Excellent: "bg-good",
  "Very good": "bg-good",
  Good: "bg-good",
  Fair: "bg-fair",
  Poor: "bg-poor",
  "Needs work": "bg-poor",
};

export function RatingBar({ label, rating, fill }: { label: string; rating: Rating; fill: number }) {
  return (
    <div className="grid grid-cols-[72px_minmax(0,1fr)_72px] items-center gap-3 text-xs">
      <span className="font-semibold">{label}</span>
      <span className="h-1 rounded-full bg-raised">
        <span className={`block h-1 rounded-full ${ratingBar[rating]}`} style={{ width: `${fill}%` }} />
      </span>
      <span className={`text-right font-semibold ${ratingColor[rating]}`}>{rating}</span>
    </div>
  );
}
