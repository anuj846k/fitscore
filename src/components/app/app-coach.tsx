"use client";

import { useEffect, useMemo } from "react";
import { ResultCoach } from "@/components/flow/coach/result-coach";
import { readRound } from "@/lib/app/bridge";
import { withCoach, type Round } from "@/lib/coach/round";
import { chooseLanguage, useSaved } from "@/lib/store";
import { useHash } from "./use-hash";

/** The coach of the phone app: the same one as on the results page, for the round that the app sent. */
export function AppCoach() {
  const hash = useHash();
  const round = useMemo(() => (hash === null ? null : readRound(hash)), [hash]);
  if (hash === null) return null;
  if (!round) return <p className="p-5 text-muted">The coach needs a finished round. Do the FitScore test first.</p>;
  return <Coach key={hash} round={round} />;
}

function Coach({ round }: { round: Round }) {
  // People can choose another language on this page. It starts with the one from the app.
  const language = useSaved()?.language ?? round.language;
  useEffect(() => {
    // Ustad Ji's rounds are always in Hindi. That must not change the language of the calm coach.
    if (round.coach === "calm") chooseLanguage(round.language);
  }, [round]);
  return (
    <main className="p-3">
      <ResultCoach round={{ ...withCoach(round, "calm"), language }} startWith={round.coach} />
    </main>
  );
}
