"use client";

import { useState } from "react";
import type { CoachError } from "@/lib/coach/reply";
import { REPORT_REASONS, type Report, type ReportReason } from "@/lib/coach/report";

type State = "closed" | "open" | "sending" | "sent";

/** Under each answer of the coach: people tell us that it is wrong or harmful, without leaving the page. */
export function ReportAnswer({ answer }: { answer: Omit<Report, "reason"> }) {
  const [state, setState] = useState<State>("closed");
  const [error, setError] = useState("");

  async function send(reason: ReportReason) {
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/coach/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...answer, reason } satisfies Report) });
      if (res.ok) return setState("sent");
      setError(((await res.json()) as CoachError).error.message);
    } catch {
      setError("The report was not sent. Check your connection and try again.");
    }
    setState("open");
  }

  if (state === "sent") {
    return (
      <p role="status" className="mt-2 text-sm text-muted">
        Thank you. We will look at this answer.
      </p>
    );
  }
  if (state === "closed") {
    return (
      <button type="button" onClick={() => setState("open")} className="mt-1 -mb-2 inline-flex min-h-12 cursor-pointer items-center text-sm text-muted underline-offset-4 hover:underline">
        Report this answer
      </button>
    );
  }
  return (
    <div className="mt-3">
      <p className="text-sm font-semibold">What is wrong with it?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {(Object.keys(REPORT_REASONS) as ReportReason[]).map((reason) => (
          <button key={reason} type="button" disabled={state === "sending"} onClick={() => send(reason)} className="min-h-12 cursor-pointer rounded-full border border-line bg-bg px-4 text-sm font-semibold hover:border-muted disabled:opacity-50">
            {REPORT_REASONS[reason]}
          </button>
        ))}
        <button type="button" disabled={state === "sending"} onClick={() => setState("closed")} className="min-h-12 cursor-pointer px-3 text-sm font-semibold text-muted">
          Cancel
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">We get only the text of this answer and your reason.</p>
      <p role="alert" className="mt-1 text-sm text-fair empty:hidden">
        {error}
      </p>
    </div>
  );
}
