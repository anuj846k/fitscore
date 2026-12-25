import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { Arrow, container, pillPrimary } from "@/components/ui";
import { PLANS } from "@/lib/score/plans";
import { decodeShare } from "@/lib/share";

export async function generateMetadata({ params }: PageProps<"/s/[code]">): Promise<Metadata> {
  const shared = decodeShare((await params).code);
  if (!shared) return {};
  const title = `${shared.score}/100 on FitScore. Beat it.`;
  return {
    title,
    description: `${shared.type}, rated ${shared.rating.toLowerCase()} for their age. Your phone counts your reps; get your own score in about 6 minutes.`,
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
  return (
    <>
        <p className="font-semibold text-muted">A friend did the {PLANS[shared.plan].name.toLowerCase()} round and scored</p>
        <p className="mt-2 font-display text-[clamp(6rem,24vw,12rem)] leading-[0.85] font-black tracking-[-0.04em] text-accent tabular-nums">
          {shared.score}
          <span className="text-[0.3em] text-muted">/100</span>
        </p>
        <h1 className="mt-4 text-[clamp(2.25rem,6vw,4rem)] leading-none font-black tracking-[-0.03em]">{shared.type}</h1>
        <p className="mt-3 max-w-[52ch] text-lg text-muted">
          Rated {shared.rating.toLowerCase()} against people of the same age. Your phone camera counts your reps at home or in the gym, and you get your own
          score out of 100.
        </p>
        <Link href="/start" className={`${pillPrimary} mt-8`}>
          Beat {shared.score} <Arrow />
        </Link>
        <p className="mt-3 text-sm text-muted">Free. No sign-up. About 6 minutes.</p>
    </>
  );
}
