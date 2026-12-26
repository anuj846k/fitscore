import Link from "next/link";
import { ScoreTicket } from "@/components/score-ticket";
import { Arrow, container, pillPrimary } from "@/components/ui";

export function Hero() {
  return (
    <section className="bg-[radial-gradient(ellipse_at_75%_65%,#f6ea5c0c,transparent_55%)] py-9 sm:py-16 lg:py-24">
      <div className={`${container} grid items-center gap-10 md:grid-cols-[1.25fr_1fr] lg:gap-16`}>
        <div>
          <h1 className="text-[clamp(3rem,8vw,5.6rem)] leading-[0.96] font-black tracking-[-0.025em]">
            What’s your <br />
            <span className="text-accent">FitScore?</span>
          </h1>
          <p className="mt-5 max-w-[38ch] text-lg text-[#d4d4d4] sm:text-xl">
            Try three exercises at home in six minutes. Your phone counts the reps. Get a score out of 100 and challenge a friend.
          </p>
          <Link href="/start" className={`${pillPrimary} mt-6 w-full sm:w-auto`}>
            Get my FitScore <Arrow />
          </Link>
          <p className="mt-3 text-center text-sm text-muted sm:text-left">Free · No sign-up · Video stays on your device</p>
        </div>
        <div className="md:rotate-3">
          <ScoreTicket example result={{ score: 76, rating: "Very good", type: "The Rock", plan: "home" }} />
        </div>
      </div>
    </section>
  );
}
