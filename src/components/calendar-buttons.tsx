"use client";

import { useState, useSyncExternalStore } from "react";
import { Arrow, pillDark } from "@/components/ui";
import { buildIcs, googleCalendarUrl, localToday, planTestDays } from "@/lib/calendar";

const noSubscribe = () => () => {};

export function CalendarButtons() {
  // The server does not know the visitor's date, so the default is set only in the browser.
  const today = useSyncExternalStore(noSubscribe, localToday, () => "");
  const [picked, setPicked] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const date = picked ?? today;
  const days = date ? planTestDays(date) : [];

  function downloadIcs() {
    if (!date) return;
    const blob = new Blob([buildIcs(days)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fitscore-days.ics";
    link.click();
    URL.revokeObjectURL(url);
    setSaved(true);
  }

  return (
    <div className="mt-8">
      <label htmlFor="fitscore-day" className="block font-bold">
        Your day
      </label>
      <input
        id="fitscore-day"
        type="date"
        value={date}
        min={today || undefined}
        onChange={(e) => {
          setPicked(e.target.value);
          setSaved(false);
        }}
        className="mt-2 min-h-12 w-full rounded-full border border-on-accent/40 bg-white/60 px-5 font-semibold text-on-accent"
      />
      <button type="button" onClick={downloadIcs} disabled={!date} className={`${pillDark} mt-3 w-full disabled:opacity-60`}>
        Add to my calendar <Arrow />
      </button>
      {days[0] && (
        <a
          href={googleCalendarUrl(days[0])}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex min-h-11 items-center justify-center font-semibold underline underline-offset-4"
        >
          Use Google Calendar instead
        </a>
      )}
      <p className="min-h-6 text-center font-semibold" aria-live="polite">
        {saved ? "Done. Open the downloaded file to add your day and your retest." : ""}
      </p>
    </div>
  );
}
