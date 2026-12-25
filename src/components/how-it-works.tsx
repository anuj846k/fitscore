import { container } from "@/components/ui";

const steps = [
  {
    title: "Pick home or gym",
    text: "Home: push-ups, chair stands and a plank, about 6 minutes. Gym: push-ups, squats, pull-ups, a run or a row, and a plank.",
  },
  {
    title: "Your phone counts the reps",
    text: "Put it on the floor or a bench, side-on. Only full reps with good form count, and the video stays on your phone.",
  },
  {
    title: "Get your FitScore, then retest in 30 days",
    text: "One score out of 100, with a rating for each exercise against your age and sex. Do it again in a month to see how far you moved.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="on-accent bg-accent py-24 text-on-accent">
      <div className={container}>
        <h2 className="max-w-[12ch] text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">
          Three steps. One month.
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t-2 border-on-accent pt-5">
              <span className="font-display text-5xl leading-none font-black">{i + 1}</span>
              <h3 className="mt-5 text-xl leading-tight font-extrabold tracking-tight">{step.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-on-accent-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
