"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toggle } from "@/components/camera/camera-copy";
import { drawCard, toBlob, type CardData } from "@/components/flow/share-card";
import { describe, scoreRating, shortResult, STEP_NAMES } from "@/components/flow/steps";
import { Toast } from "@/components/toast";
import { Arrow, pillPrimary } from "@/components/ui";
import { buildIcs, googleCalendarUrl, localToday, retestDay } from "@/lib/calendar";
import { CARD_POSES } from "@/components/form-guide/scenes";
import { roundOf } from "@/lib/coach/round";
import type { Metric } from "@/lib/score/levels";
import { fitScore, PLANS, strongest, type StepId } from "@/lib/score/plans";
import { ResultCoach } from "@/components/flow/coach/result-coach";
import { SocialShare } from "@/components/flow/social-share";
import { RATINGS } from "@/lib/score/rate";
import { caption, encodeShare, type Shared } from "@/lib/share";
import { SITE_URL } from "@/lib/site";
import { recordScore, useSaved } from "@/lib/store";

export function ResultsView() {
  const saved = useSaved();
  const [status, setStatus] = useState("");
  const [usePhoto, setUsePhoto] = useState(false);
  const clearStatus = useCallback(() => setStatus(""), []);
  const plan = saved?.plan ? PLANS[saved.plan] : null;
  const result = plan && saved?.profile ? fitScore(plan, saved.results, saved.profile) : null;
  const score = result?.score ?? null;

  useEffect(() => {
    if (plan && score !== null) recordScore(plan.id, score);
  }, [plan, score]);

  if (saved === null) return <p className="text-muted">Loading…</p>;
  if (!plan || !saved.profile || !result) {
    return (
      <div className="max-w-[560px]">
        <h1 className="text-4xl font-black">No results yet</h1>
        <p className="mt-3 mb-6 text-muted">Do the exercises first. Your FitScore shows here when you finish.</p>
        <Link href="/start" className={pillPrimary}>
          Start <Arrow />
        </Link>
      </div>
    );
  }

  const missing = plan.scored.filter((s) => !saved.results[s]);
  if (score === null) {
    return (
      <div className="max-w-[560px]">
        <h1 className="text-4xl font-black">Almost there</h1>
        <p className="mt-3 mb-6 text-muted">Your FitScore needs a result for {missing.map((s) => STEP_NAMES[s].toLowerCase()).join(" and ")}.</p>
        <Link href={`/start/${missing[0]}`} className={pillPrimary}>
          Go to {STEP_NAMES[missing[0]].toLowerCase()} <Arrow />
        </Link>
      </div>
    );
  }

  const rating = scoreRating(score);
  const lines = [
    ...result.parts.map((p) => ({ name: STEP_NAMES[p.step], value: describe(p.step, p.result).split(" ")[0] })),
  ];
  const previous = saved.history.filter((h) => h.plan === plan.id).at(-2);
  const today = localToday();
  const retest = retestDay(today);

  const best = strongest(result.parts);
  const bestPart = result.parts.find((p) => p.step === best?.step);
  // The photo from the strongest exercise, or else from any exercise done with the camera.
  const order: StepId[] = [...(best ? [best.step] : []), ...plan.steps];
  const shot = order.map((s) => saved.results[s]?.snapshot).find(Boolean) ?? null;
  const site = process.env.NEXT_PUBLIC_SITE_URL ? SITE_URL : new URL(window.location.origin);
  const card: CardData = {
    score,
    rating,
    lines,
    photo: usePhoto ? shot : null,
    pose: CARD_POSES[best?.step ?? "pushups"],
    type:
      best && bestPart
        ? { title: best.title, line: `Strongest at ${STEP_NAMES[best.step].toLowerCase()}: ${describe(best.step, bestPart.result).split(" ")[0]}, ${bestPart.rated.rating}` }
        : null,
    plan: plan.name,
    date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    site: site.host,
  };

  const shared: Shared = {
    score,
    rating: RATINGS.find((r) => r === rating) ?? "Fair",
    type: best?.title ?? "The All-rounder",
    plan: plan.id,
  };
  const shareUrl = new URL(`/s/${encodeShare(shared)}`, site).toString();

  async function cardFile() {
    const blob = await toBlob(await drawCard(card));
    return new File([blob], `fitscore-${score}.png`, { type: "image/png" });
  }

  async function share() {
    try {
      const file = await cardFile().catch(() => null);
      if (!file || !navigator.canShare?.({ files: [file] })) {
        await navigator.share({ text: caption(shared, shareUrl) });
        return;
      }
      await navigator.share({ files: [file], text: caption(shared, shareUrl) });
      setStatus("");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setStatus("Sharing did not work on this browser. Download the image instead.");
    }
  }

  async function download() {
    try {
      const file = await cardFile();
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Saved the image. Post it wherever you like.");
    } catch {
      setStatus("The image could not be made on this browser. Try another browser.");
    }
  }

  function addRetest() {
    const url = URL.createObjectURL(new Blob([buildIcs([retest])], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "fitscore-retest.ics";
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Open the downloaded file to add the retest to your calendar.");
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:auto-rows-min lg:gap-9 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Toast message={status} onDone={clearStatus} />
      <section className="min-w-0 lg:col-start-1 lg:row-start-1">
        <h1 className="text-xl font-extrabold">Your FitScore</h1>
        <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-2">
          <p className="font-display text-[clamp(5rem,21vw,9rem)] leading-[0.9] font-black tracking-[-0.025em] text-accent tabular-nums">
            {score}<span className="ml-1 text-[0.27em] tracking-tight text-muted">/100</span>
          </p>
          <p className="pb-1 font-display text-2xl font-extrabold">{rating}</p>
        </div>
        <p className="mt-3 text-muted">
          {plan.name} round · Scored for {saved.profile.sex === "man" ? "men" : "women"} aged {saved.profile.age}
        </p>
        {previous && (
          <p className="mt-2 text-muted">
            Last time: {previous.score} ({score - previous.score >= 0 ? "+" : ""}
            {score - previous.score}).
          </p>
        )}
      </section>

      <ResultCoach round={roundOf(plan.id, saved.language, saved.profile, saved.results)} />

      <section className="on-accent min-w-0 self-start rounded-3xl bg-accent p-4 text-on-accent sm:p-6 lg:col-start-2 lg:row-span-4 lg:row-start-1">
        <h2 className="font-display text-2xl font-black tracking-tight">Challenge a friend</h2>
        <p className="mt-1 text-sm text-on-accent-muted">Send the {plan.name.toLowerCase()} round with your score. Your photo and age stay out of the link.</p>
        <SocialShare shared={shared} url={shareUrl} makeFile={cardFile} onStatus={setStatus} onShare={share} />
        <CardPreview card={card} />
        {shot && (
          <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input type="checkbox" checked={usePhoto} onChange={(e) => setUsePhoto(e.target.checked)} className="size-5 accent-on-accent" />
            Put my photo on the card
          </label>
        )}
        {shot && <p className="text-sm text-on-accent-muted">The photo is from your camera and stays on this device until you share it.</p>}
        <button type="button" onClick={download} className="mt-2 min-h-11 w-full cursor-pointer rounded-full border border-black/40 font-bold hover:bg-black/5">
          Download score card
        </button>
      </section>

      <section className="min-w-0 lg:col-start-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="text-2xl font-black">Exercise breakdown</h2>
          <Link href="/scoring" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
            How scoring works
          </Link>
        </div>
        <ul className="mt-4 grid gap-3">
          {result.parts.map((p) => (
            <li key={p.step} className="rounded-[20px] border border-line bg-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-extrabold">{STEP_NAMES[p.step]}</h3>
                <p className="font-semibold tabular-nums">{p.rated.points} / 100</p>
              </div>
              <div className="my-3 h-1.5 rounded-full bg-white/10" aria-hidden="true">
                <div className="h-full rounded-full bg-accent" style={{ width: p.rated.points + "%" }} />
              </div>
              <p className="mt-1">
                {describe(p.step, p.result)}: <span className="font-bold">{p.rated.rating}</span>
                {p.result.method === "typed" && <span className="text-muted"> (typed in)</span>}
              </p>
              {p.rated.next && (
                <p className="mt-1 text-sm text-muted">
                  Next goal: {nextGoal(p.result.metric, p.rated.next.value)} for {p.rated.next.rating}.
                </p>
              )}
              <p className="mt-2 text-xs text-muted">Chart: {p.source}.</p>
            </li>
          ))}
        </ul>
      </section>
      <aside className="flex flex-col gap-4 lg:col-start-1">
        <div className="rounded-[20px] border border-line bg-card p-6">
          <h2 className="text-xl font-extrabold">Retest in 30 days</h2>
          <p className="mt-1 text-muted">Same exercises, same chart. See how far you move.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={addRetest} className={toggle(false)}>
              Add to my calendar
            </button>
            <a href={googleCalendarUrl(retest)} target="_blank" rel="noopener noreferrer" className={`${toggle(false)} inline-flex items-center`}>
              Google Calendar
            </a>
          </div>
        </div>
        <Link href="/start" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
          Do it again or switch between home and gym
        </Link>
        <p className="text-xs text-muted">FitScore is a fitness score to track your progress. It is not a medical check.{" "}
          <Link href="/disclaimer" className="underline underline-offset-4 hover:text-text">
            Safety and disclaimer
          </Link>
        </p>
      </aside>
    </div>
  );
}

/** Shows the card image that will be shared, so people see it before they post it. */
function CardPreview({ card }: { card: CardData }) {
  const [src, setSrc] = useState<string | null>(null);
  const key = JSON.stringify(card);
  useEffect(() => {
    let live = true;
    drawCard(JSON.parse(key) as CardData)
      .then((canvas) => live && setSrc(canvas.toDataURL("image/png")))
      .catch(() => live && setSrc(null));
    return () => {
      live = false;
    };
  }, [key]);
  return (
    <div className="mx-auto mt-4 aspect-[4/5] max-w-72 overflow-hidden rounded-xl bg-on-accent">
      {src && (
        // A generated data image; next/image adds nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`Score card: FitScore ${card.score}, ${card.rating}`} width={1080} height={1350} className="h-full w-full" />
      )}
    </div>
  );
}

/** "22", "2:00 or longer" for a hold, "12:00 or faster" for a run. */
function nextGoal(metric: Metric, value: number): string {
  const goal = shortResult(metric, value);
  if (metric === "run") return `${goal} or faster`;
  return metric === "plank" ? `${goal} or longer` : goal;
}
