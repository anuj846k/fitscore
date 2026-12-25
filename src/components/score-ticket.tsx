import { Logo } from "@/components/logo";
import { PLANS } from "@/lib/score/plans";
import type { Shared } from "@/lib/share";

export function ScoreTicket({ result, example = false }: { result: Shared; example?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-96 rounded-3xl border border-white/15 bg-card p-2 shadow-2xl">
      <div className="flex items-center justify-between gap-2 px-3 py-3">
        <Logo />
        <span className="text-sm text-muted">{example ? "Sample score" : "Friend’s score"}</span>
      </div>
      <div className="rounded-2xl bg-accent px-5 py-5 text-on-accent sm:px-7 sm:py-7">
        <div className="flex items-center justify-between gap-4 text-sm font-bold">
          {PLANS[result.plan].name} round
          <span aria-hidden="true" className="h-4 w-20 bg-[repeating-linear-gradient(-60deg,#111_0_4px,transparent_4px_8px)]" />
        </div>
        <p className="my-4 font-display text-[clamp(5rem,23vw,8rem)] leading-none font-black tracking-[-0.025em] tabular-nums">
          {result.score}<span className="ml-2 text-[0.25em] tracking-tight">/100</span>
        </p>
        <div className="h-2 overflow-hidden rounded-full bg-black/15">
          <div className="h-full rounded-full bg-on-accent" style={{ width: result.score + "%" }} />
        </div>
        <div className="mt-5 border-t border-dashed border-black/40 pt-4">
          <p className="font-display text-3xl leading-tight font-black tracking-tight">{result.type}</p>
          <p className="text-on-accent-muted">{result.rating} for {example ? "this" : "their"} age group</p>
        </div>
      </div>
    </div>
  );
}
