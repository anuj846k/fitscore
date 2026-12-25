import { PLANS, type PlanId } from "./score/plans.ts";
import { RATINGS, type Rating } from "./score/rate.ts";

/**
 * What a share link carries. Only these known values are accepted, so nobody can put their
 * own words on our share image by editing a link. No photo and no personal data go in it.
 */
export type Shared = { score: number; rating: Rating; type: string; plan: PlanId };

/** The order is part of the share code. "The Spring" is no longer given, but old links still use it. */
export const TYPES = ["The Pusher", "The Spring", "The Piston", "The Climber", "The Engine", "The Rock", "The All-rounder"] as const;

const toBase64Url = (s: string) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromBase64Url = (s: string) => atob(s.replace(/-/g, "+").replace(/_/g, "/"));

/** A short code like "58.3.3.gym": score, rating index, type index, plan. */
export function encodeShare(s: Shared): string {
  const raw = [s.score, RATINGS.indexOf(s.rating), Math.max(0, TYPES.indexOf(s.type as (typeof TYPES)[number])), s.plan].join(".");
  return toBase64Url(raw);
}

export function decodeShare(code: string): Shared | null {
  let raw: string;
  try {
    raw = fromBase64Url(code);
  } catch {
    return null;
  }
  const [score, rating, type, plan] = raw.split(".");
  const n = Number(score);
  const r = RATINGS[Number(rating)];
  const t = TYPES[Number(type)];
  if (!Number.isInteger(n) || n < 0 || n > 100 || !r || !t || !Object.hasOwn(PLANS, plan)) return null;
  return { score: n, rating: r, type: t, plan: plan as PlanId };
}

function challenge(s: Shared) {
  const goal = s.score === 100 ? "match" : "beat";
  return `I scored ${s.score}/100 on the FitScore ${s.plan} round. Can you ${goal} my score? #FitScore2027`;
}

export function caption(s: Shared, url: string): string {
  return `${challenge(s)} ${url}`;
}

/** Links that open each app's post box with the text and the link filled in. */
export function shareLinks(s: Shared, url: string) {
  const text = caption(s, url);
  const withoutUrl = challenge(s);
  const q = encodeURIComponent;
  return {
    x: `https://x.com/intent/post?text=${q(withoutUrl)}&url=${q(url)}`,
    whatsapp: `https://wa.me/?text=${q(text)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${q(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${q(url)}`,
    threads: `https://www.threads.net/intent/post?text=${q(text)}`,
    telegram: `https://t.me/share/url?url=${q(url)}&text=${q(withoutUrl)}`,
  };
}
