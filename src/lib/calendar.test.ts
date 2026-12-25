import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, buildIcs, googleCalendarUrl, planTestDays } from "./calendar.ts";

const fixedNow = new Date("2026-12-20T10:00:00.000Z");

test("plans the test on the picked day and the retest 30 days later", () => {
  const [testDay, retest] = planTestDays("2026-12-20");
  assert.equal(testDay.date, "2026-12-20");
  assert.equal(retest.date, "2027-01-19");
});

test("adds days across month and leap-year ends", () => {
  assert.equal(addDays("2027-01-31", 1), "2027-02-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
});

test("builds one all-day event for each planned day", () => {
  const ics = buildIcs(planTestDays("2026-12-20"), fixedNow);
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 2);
  assert.match(ics, /DTSTART;VALUE=DATE:20261220\r\nDTEND;VALUE=DATE:20261221/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270119\r\nDTEND;VALUE=DATE:20270120/);
  assert.match(ics, /DTSTAMP:20261220T100000Z/);
});

test("uses CRLF line endings and wraps the events in one calendar", () => {
  const ics = buildIcs(planTestDays("2026-12-20"), fixedNow);
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(!/[^\r]\n/.test(ics));
});

test("escapes commas, semicolons and backslashes in text", () => {
  const ics = buildIcs([{ date: "2027-01-01", title: "a, b; c\\d", description: "x" }], fixedNow);
  assert.match(ics, /SUMMARY:a\\, b\\; c\\\\d/);
});

test("builds a Google Calendar link for the test day", () => {
  const [testDay] = planTestDays("2026-12-20");
  const url = new URL(googleCalendarUrl(testDay));
  assert.equal(url.hostname, "calendar.google.com");
  assert.equal(url.searchParams.get("action"), "TEMPLATE");
  assert.equal(url.searchParams.get("dates"), "20261220/20261221");
  assert.equal(url.searchParams.get("text"), testDay.title);
});
