import type { ReactNode } from "react";
import { Check, RatingBar, container } from "@/components/ui";
import { LANGUAGE_IDS, LANGUAGES } from "@/lib/languages/languages";

function Card({ icon, title, text, children, className = "" }: {
  icon: ReactNode;
  title: string;
  text: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <article className={`flex flex-col rounded-[20px] border border-line bg-card p-6 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-raised text-text">{icon}</span>
      <h3 className="mt-6 text-lg font-extrabold tracking-tight">{title}</h3>
      <p className="mt-2 text-base leading-relaxed text-muted">{text}</p>
      {children && <div className="mt-auto pt-6">{children}</div>}
    </article>
  );
}

const icon = (d: string) => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Features() {
  return (
    <section id="features" className="py-12 md:py-20">
      <div className={container}>
        <h2 className="max-w-[18ch] text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">
          Your numbers, rated for your age.
        </h2>

        <div className="mt-7 grid gap-4 md:grid-cols-6">
          <Card
            className="md:col-span-3"
            icon={icon("M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z")}
            title="Camera rep counting and form check"
            text="Prop your phone against a dumbbell. It counts every rep and only credits the ones with full range."
          >
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-raised px-3 py-1.5 text-sm font-bold tabular-nums">7 reps</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-good px-3 py-1.5 text-xs font-bold text-on-accent">
                <Check /> Chin over bar
              </span>
            </div>
          </Card>

          <Card
            className="md:col-span-3"
            icon={icon("M5 20V10M12 20V4M19 20v-7")}
            title="Your next goal for each exercise"
            text="Strength, legs, core and cardio, each rated from Needs work to Excellent, with your next goal."
          >
            <div className="space-y-2.5">
              <RatingBar label="Push-ups" rating="Very good" fill={78} />
              <RatingBar label="Squats" rating="Good" fill={62} />
              <RatingBar label="Cardio" rating="Fair" fill={44} />
            </div>
          </Card>

          <Card
            className="md:col-span-6"
            icon={icon("M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13")}
            title="A coach who speaks your language"
            text="The coach counts out loud and corrects your form while you move, so you do not have to look at the phone. After the round, ask about your result with your voice."
          >
            <ul className="flex flex-wrap gap-2">
              {LANGUAGE_IDS.map((id) => (
                <li key={id} lang={id} className="rounded-full bg-raised px-3 py-1.5 text-sm font-bold">
                  {LANGUAGES[id].name}
                </li>
              ))}
            </ul>
          </Card>

          <Card
            className="md:col-span-2"
            icon={icon("M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 11a3 3 0 100-6M22 21a6 6 0 00-5-5.9")}
            title="Rated against your age group"
            text="Compared only with people of your age and sex, so a 52-year-old and a 24-year-old both get a fair read."
          >
            <p className="font-display text-4xl font-black tracking-tight">Good</p>
            <p className="text-sm text-muted">for men 35–39</p>
          </Card>

          <Card
            className="md:col-span-2"
            icon={icon("M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4")}
            title="Shareable score card"
            text="One card, one number, one dare. Send it to the group chat and see who replies."
          >
            <p className="rounded-xl bg-accent px-4 py-3 font-display font-extrabold text-on-accent">
              My FitScore: 75.
              <br />
              Beat it.
            </p>
          </Card>

          <Card
            className="md:col-span-2"
            icon={icon("M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2")}
            title="Retest in 30 days"
            text="Same exercises, same chart. Compare your score with your last round."
          >
            <p className="font-display text-4xl font-black tracking-tight tabular-nums">
              52 <span className="text-muted">→</span> 60
            </p>
            <p className="text-sm text-good">+8 points</p>
          </Card>
        </div>
      </div>
    </section>
  );
}
