export type TestDay = {
  /** Local date, YYYY-MM-DD. */
  date: string;
  title: string;
  description: string;
};

export const RETEST_AFTER_DAYS = 30;

const pad = (n: number) => String(n).padStart(2, "0");

/** Today in the visitor's own time zone, YYYY-MM-DD. */
export function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Calendar event for the retest, 30 days after the given day. */
export function retestDay(from: string): TestDay {
  return {
    date: addDays(from, RETEST_AFTER_DAYS),
    title: "FitScore: retest",
    description: "Do the same exercises again and see how far your FitScore moved in 30 days.",
  };
}

/** Adds whole days to a YYYY-MM-DD date. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The day the person picked, and the retest 30 days later. */
export function planTestDays(testDate: string): TestDay[] {
  return [
    {
      date: testDate,
      title: "FitScore: do your exercises",
      description: "Home: push-ups, squats, high knees and a plank, about 9 minutes. Gym: push-ups, squats, pull-ups, a treadmill run and a plank. Then share your score card.",
    },
    retestDay(testDate),
  ];
}

const compact = (date: string) => date.replaceAll("-", "");

const nextDay = (date: string) => addDays(date, 1);

// RFC 5545 text escaping.
const escapeText = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Builds an .ics file with one all-day event for each day. */
export function buildIcs(days: TestDay[], now: Date = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const events = days.flatMap((day) => [
    "BEGIN:VEVENT",
    `UID:fitscore-${compact(day.date)}@fitscore`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(day.date)}`,
    `DTEND;VALUE=DATE:${compact(nextDay(day.date))}`,
    `SUMMARY:${escapeText(day.title)}`,
    `DESCRIPTION:${escapeText(day.description)}`,
    "END:VEVENT",
  ]);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FitScore//Days//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR", ""].join("\r\n");
}

/** Google Calendar link for one all-day event. */
export function googleCalendarUrl(day: TestDay): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: day.title,
    dates: `${compact(day.date)}/${compact(nextDay(day.date))}`,
    details: day.description,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
