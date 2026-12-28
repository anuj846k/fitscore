import { scoreRating } from "@/components/flow/steps";
import { strongest, type Profile } from "@/lib/score/plans";
import { RATINGS } from "@/lib/score/rate";
import { caption, encodeShare, type Shared } from "@/lib/share";
import { beats, scoreOf, TEST_PLAN, type Test } from "./saved";
import { SITE } from "./site";

/** The address without "https://", as it stands on the cards. */
export const SITE_NAME = SITE.replace(/^https?:\/\//, "");

/** What a link about a test carries: only the score, the rating, the title and the round. */
export function sharedOf(test: Test, profile: Profile): Shared {
  const rating = scoreRating(test.score);
  return {
    score: test.score,
    rating: RATINGS.find((r) => r === rating) ?? RATINGS[0],
    type: strongest(scoreOf(test.values, profile).parts)?.title ?? "The All-rounder",
    plan: TEST_PLAN.id,
  };
}

export const testMessage = (shared: Shared) => caption(shared, `${SITE}/s/${encodeShare(shared)}`);

export const dailyMessage = (name: string, days: number) =>
  `${name} done${days > 1 ? `, ${days} days in a row` : ""}. Your turn: ${SITE}`;

/** How a test went against the friend who sent the challenge. */
export function againstRival(score: number, rival: number): string {
  if (score === rival) return score === 100 ? "You matched your friend. 100 is the top!" : "The same score as your friend. One more rep would win it.";
  const points = Math.abs(score - rival);
  const words = `${points} ${points === 1 ? "point" : "points"}`;
  return beats(score, rival) ? `You beat your friend by ${words}!` : `${words} more to beat your friend.`;
}
