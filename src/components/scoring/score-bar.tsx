import type { KeyboardEvent, ReactNode } from "react";
import { describe, shortResult, unitOf } from "@/components/flow/steps";
import type { Levels, Metric } from "@/lib/score/levels";
import type { StepId } from "@/lib/score/plans";
import { fullScoreResult, rate, RATINGS, resultFor } from "@/lib/score/rate";

const STEP_COLORS = ["bg-step-1", "bg-step-2", "bg-step-3", "bg-step-4", "bg-step-5"];

/** Five equal steps of 20 points, with one label at the end of each step and the rating names below. */
export function RatingSteps({ start, ends, current, children }: { start: string; ends: string[]; current?: string; children?: ReactNode }) {
  return (
    <div>
      <div className="relative mb-1.5 h-5 text-sm tabular-nums">
        {/* On a phone there is no room for it next to the first number. */}
        <span className="absolute left-0 text-muted max-sm:hidden">{start}</span>
        {ends.map((end, i) => (
          <span key={i} className="absolute -translate-x-1/2 font-semibold" style={{ left: `${(i + 1) * 20}%` }}>
            {end}
          </span>
        ))}
      </div>
      <div className="relative">
        <div className="flex gap-0.5" aria-hidden="true">
          {STEP_COLORS.map((color) => (
            <span key={color} className={`h-3 flex-1 first:rounded-l-full last:rounded-r-full ${color}`} />
          ))}
        </div>
        {children}
      </div>
      <div className="mt-2.5 grid grid-cols-5 gap-0.5 text-center text-xs leading-tight">
        {RATINGS.map((name) => (
          <span key={name} className={name === current ? "font-bold text-text" : "text-muted"}>
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

type Props = { step: StepId; name: string; metric: Metric; levels: Levels; value: number; onChange: (value: number) => void };

/** The chart of one exercise. Its handle is a result: drag it to see the points and the rating. */
export function ScoreBar({ step, name, metric, levels, value, onChange }: Props) {
  const { points, rating } = rate(value, levels);
  const result = describe(step, { metric, value, method: "typed" });
  const pointsText = `${points} ${points === 1 ? "point" : "points"}`;
  const best = fullScoreResult(levels);
  const ends = [...[...levels.limits].reverse(), best].map((v) => shortResult(metric, v));

  // The keys move by one result, not by one point, because one rep can be worth several points.
  function onKeyDown(e: KeyboardEvent) {
    const better = (levels.lowerIsBetter ? -1 : 1) * (unitOf(metric) === "min:sec" || metric === "highknees" ? 5 : 1);
    const moves: Record<string, number> = {
      ArrowRight: value + better,
      ArrowUp: value + better,
      ArrowLeft: value - better,
      ArrowDown: value - better,
      Home: resultFor(0, levels),
      End: best,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const [low, high] = [resultFor(0, levels), best].sort((a, b) => a - b);
    onChange(Math.min(high, Math.max(low, moves[e.key])));
  }

  return (
    <div>
      <RatingSteps start={unitOf(metric)} ends={ends} current={rating}>
        <input
          type="range"
          min={0}
          max={100}
          value={points}
          onChange={(e) => onChange(resultFor(Number(e.target.value), levels))}
          onKeyDown={onKeyDown}
          aria-label={`Try a result for ${name.toLowerCase()}`}
          aria-valuetext={`${result}, ${pointsText}, ${rating}`}
          // The handle is 24px wide. Half of it hangs over each end, so its centre is exactly on the chart.
          className="score-slider absolute -top-4 -left-3 h-11 w-[calc(100%+24px)]"
        />
      </RatingSteps>
      <p className="mt-4 text-lg">
        {result} = <strong className="font-extrabold tabular-nums">{pointsText}</strong>
      </p>
    </div>
  );
}
