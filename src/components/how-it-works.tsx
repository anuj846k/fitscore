import { container } from "@/components/ui";

const steps = [
  {
    title: "Pick home or gym",
    text: "Home: push-ups, squats, high knees and a plank, about 9 minutes. Gym: push-ups, squats, pull-ups, a treadmill run and a plank.",
  },
  {
    title: "Your phone counts the reps",
    text: "Put it on the floor or a bench, side-on. Only full reps with good form count, and the video stays on your phone.",
  },
  {
    title: "Challenge a friend",
    text: "Send your score card or a link to the same round. Try again in 30 days to track your progress.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="on-accent bg-accent py-12 md:py-20 text-on-accent">
      <div className={container}>
        <h2 className="max-w-[12ch] text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">
          How it works
        </h2>
        <ol className="mt-7 grid gap-6 md:grid-cols-3 md:gap-6">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t-2 border-on-accent pt-5">
              <span className="font-display text-3xl leading-none font-black">{i + 1}</span>
              <h3 className="mt-2 text-xl leading-tight font-extrabold tracking-tight">{step.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-on-accent-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
