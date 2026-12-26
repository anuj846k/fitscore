import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ScoreTicket } from "@/components/score-ticket";
import { PageHeader } from "@/components/page-header";
import { Arrow, container, pillPrimary } from "@/components/ui";
import { PLANS } from "@/lib/score/plans";
import { decodeShare } from "@/lib/share";

export async function generateMetadata({ params }: PageProps<"/s/[code]">): Promise<Metadata> {
  const shared = decodeShare((await params).code);
  if (!shared) return {};
  const title = `${shared.score}/100 on FitScore. ${shared.score === 100 ? "Match it." : "Beat it."}`;
  return {
    title,
    description: `${shared.type}, rated ${shared.rating.toLowerCase()} for their age. Your phone counts your reps; get your own score in ${PLANS[shared.plan].minutes.toLowerCase()}.`,
    // A shared result is for friends, not for search engines.
    robots: { index: false },
    twitter: { card: "summary_large_image", title },
    openGraph: { title },
  };
}

/** The page a shared link opens: the friend's result and a way to get your own. */
export default function SharedPage({ params }: PageProps<"/s/[code]">) {
  return (
    <>
      <PageHeader back={{ href: "/", label: "Home page" }} />
      <main className={`${container} pt-6 pb-24`}>
        {/* The result comes from the link, so it streams in after the page frame. */}
        <Suspense fallback={<p className="text-muted">Loading the score…</p>}>
          <SharedResult params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function SharedResult({ params }: { params: Promise<{ code: string }> }) {
  const shared = decodeShare((await params).code);
  if (!shared) notFound();
  const plan = PLANS[shared.plan];
  const goal = shared.score === 100 ? "match" : "beat";
  return (
    <div className="grid items-center gap-7 md:grid-cols-2 md:gap-14 md:py-14">
      <ScoreTicket result={shared} />
      <div>
        <h1 className="text-4xl leading-none font-black tracking-tight sm:text-6xl">Can you {goal} {shared.score}?</h1>
        <p className="mt-3 text-lg">Take the same {plan.name.toLowerCase()} round. Your score is rated for your age and sex.</p>
        <p className="mt-3 text-muted">{plan.steps.length} exercises · {plan.minutes}</p>
        <p className="text-muted">You’ll need {plan.needs.charAt(0).toLowerCase() + plan.needs.slice(1)}</p>
        <Link href={`/start?round=${plan.id}`} className={`${pillPrimary} mt-5 w-full sm:w-auto`}>
          Take the challenge <Arrow />
        </Link>
        <p className="mt-3 text-sm text-muted">Free · No sign-up · Camera optional</p>
      </div>
    </div>
  );
}
