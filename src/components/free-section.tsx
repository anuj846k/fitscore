import { CalendarButtons } from "@/components/calendar-buttons";
import Link from "next/link";
import { Arrow, Check, container, pillPrimary } from "@/components/ui";

const included = [
  "Home: push-ups, squats, high knees and a plank",
  "Gym: push-ups, squats, pull-ups, cardio and a plank",
  "Your FitScore out of 100",
  "A rating for your age and sex",
  "A score card you can share",
];

export function FreeSection() {
  return (
    <section id="free" className="pb-16 pt-4 md:py-16">
      <div className={`${container} grid items-start gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)]`}>
        <div>
          <h2 className="max-w-[14ch] text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">
            Pick your day. It is free.
          </h2>
          <p className="mt-4 max-w-[52ch] text-lg text-muted">
            There is no sign-up and no payment. Choose the day you want to do it, and your
            calendar reminds you on that day and again 30 days later.
          </p>
          <Link href="/start" className={`${pillPrimary} mt-8`}>
            Or start right now <Arrow />
          </Link>
          <ul className="mt-8 space-y-3">
            {included.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <Check /> {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="on-accent rounded-[20px] bg-accent p-4 sm:p-7 text-on-accent">
          <h3 className="text-2xl font-black tracking-tight">Add it to your calendar</h3>
          <p className="mt-2 text-on-accent-muted">Two all-day reminders: your day and your retest.</p>
          <CalendarButtons />
        </div>
      </div>
    </section>
  );
}
