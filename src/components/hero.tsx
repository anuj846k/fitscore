import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { PhoneMock } from "@/components/phone-mock";
import { Arrow, container, pillPrimary } from "@/components/ui";

const stats = [
  { value: "6 min", label: "At home, no equipment" },
  { value: "0–100", label: "One score" },
  { value: "30 days", label: "Then do it again" },
];

export function Hero() {
  return (
    <section className="pt-10 pb-24 lg:pt-16">
      <div className={`${container} grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_340px]`}>
        <div>
          <div className="flex items-center gap-3">
            <LogoMark size={56} />
            <div>
              <p className="font-display text-3xl font-extrabold tracking-tight">FitScore</p>
              <p className="text-sm font-semibold text-muted">A score for your fitness.</p>
            </div>
          </div>

          <h1 className="mt-8 text-[clamp(3rem,7.5vw,5.25rem)] leading-[0.95] font-black tracking-[-0.04em]">
            New Year,
            <br />
            <span className="text-accent">New Score.</span>
          </h1>
          <p className="mt-6 max-w-[34ch] text-lg text-[#d4d4d4]">
            Your phone camera counts your reps, at home or in the gym. You get one score out of 100, rated for your age.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href="/start" className={pillPrimary}>
              Get my FitScore <Arrow />
            </Link>
            <p className="text-sm text-muted">No sign-up. Works in your browser.</p>
          </div>

          <dl className="mt-12 grid max-w-[460px] grid-cols-3 gap-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-2xl font-extrabold tracking-tight tabular-nums">{stat.value}</dd>
                <dd className="mt-1 text-sm text-muted">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <PhoneMock />
      </div>
    </section>
  );
}
