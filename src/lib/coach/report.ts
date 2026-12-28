import { isCoachId, type CoachId } from "./coaches.ts";
import { isLanguageId, type LanguageId } from "../languages/languages.ts";

/** Why people report an answer of the coach. Google Play asks every app with AI answers for this. */
export const REPORT_REASONS = {
  harmful: "It is harmful or rude",
  wrong: "It is wrong",
  other: "Something else",
} as const;
export type ReportReason = keyof typeof REPORT_REASONS;

/** Only the answer and the reason. No age, no sex and no question. */
export type Report = { text: string; reason: ReportReason; coach: CoachId; language: LanguageId };

/** Longer than any answer of the coach. */
const MAX_CHARS = 1200;

/** Reads a report that came from a browser. Null when something is missing or is not possible. */
export function parseReport(data: unknown): Report | null {
  const { text, reason, coach, language } = (data ?? {}) as Partial<Report>;
  if (typeof text !== "string" || !text.trim() || text.length > MAX_CHARS) return null;
  if (!Object.hasOwn(REPORT_REASONS, String(reason)) || !isCoachId(String(coach)) || !isLanguageId(language)) return null;
  return { text: text.trim(), reason: reason!, coach: coach!, language };
}

/** The message for the channel of the maker. It may not call people ("@everyone"), whatever is in the text. */
export const reportMessage = ({ text, reason, coach, language }: Report) => ({
  content: `**Coach answer reported:** ${REPORT_REASONS[reason]}\nCoach: ${coach}, language: ${language}\n>>> ${text}`,
  allowed_mentions: { parse: [] },
});
