"use client";

import { useEffect, useState } from "react";

/**
 * A short message at the bottom of the screen ("Link copied."), read out by screen readers.
 * It hides itself after a few seconds; a new message restarts the timer.
 */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  // Keep the last text while the toast fades out (updated during render, not in an effect).
  const [shown, setShown] = useState(message);
  if (message && message !== shown) setShown(message);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDone, 2800);
    return () => clearTimeout(timer);
  }, [message, onDone]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <p
        className={`flex max-w-[480px] items-center gap-2 rounded-full bg-text px-5 py-3 text-sm font-semibold text-bg shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
          message ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0 text-good">
          <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {message || shown}
      </p>
    </div>
  );
}
