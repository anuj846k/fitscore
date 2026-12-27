"use client";

import { LANGUAGE_IDS, LANGUAGES, type LanguageId } from "@/lib/languages/languages";
import { chooseLanguage, useSaved } from "@/lib/store";

/** Chooses the language of the coach. The choice is kept for every exercise. */
export function LanguageSelect({ className = "", ...rest }: { id?: string; "aria-label"?: string; className?: string }) {
  const language = useSaved()?.language ?? "en";
  return (
    <span className={`relative inline-flex ${className}`}>
      <select
        {...rest}
        value={language}
        onChange={(e) => chooseLanguage(e.target.value as LanguageId)}
        className="min-h-[inherit] w-full cursor-pointer appearance-none rounded-full border border-line bg-raised pr-10 pl-5 font-semibold text-text transition-colors hover:bg-line"
      >
        {LANGUAGE_IDS.map((id) => (
          <option key={id} value={id} lang={id}>
            {LANGUAGES[id].name}
          </option>
        ))}
      </select>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2">
        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
