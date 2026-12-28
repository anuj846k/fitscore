import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { DOCTOR_RULE, STOP_RULE } from "@/components/safety";
import { container } from "@/components/ui";
import { MIN_AGE } from "@/lib/score/levels";

export const metadata: Metadata = {
  title: "Safety and disclaimer - FitScore",
  description: "Read this before you exercise with FitScore: your health, what the score means, and your data.",
};

const sections = [
  {
    title: "Your health",
    points: [
      "FitScore is not medical advice, and it does not replace a doctor.",
      `FitScore is for people aged ${MIN_AGE} and over.`,
      DOCTOR_RULE,
      `${STOP_RULE} If it does not go away, or you find it hard to breathe, get medical help right away.`,
      "Warm up first. Use a floor that is not slippery, and keep clear space around you.",
      "Check that a pull-up bar or a treadmill is safe before you use it.",
      "You choose how hard you go. You do the exercises at your own risk.",
    ],
  },
  {
    title: "Your score",
    points: [
      "Your FitScore is an estimate to track your progress. It is not a medical test, and it does not show if you are healthy.",
      "The camera can miss a rep or count one too many, for example in poor light or when your whole body is not in the picture.",
      "Some charts come from published studies, and some are our own estimates. The scoring page shows which is which.",
      "Results that people type in are not checked.",
      "The coach on the results page is an AI. It can be wrong, and it is not a doctor.",
    ],
  },
  {
    title: "Your data",
    points: [
      "The camera video is used on your device to count your reps. It is not recorded and not sent to us.",
      "Your age, sex, results and photos are kept in this browser. Clear your browser data to delete them.",
      "If you tap “Hear from your coach” or “Ask a question” on the results page, your age, sex, results and spoken question go to our server and to Sarvam AI, which writes and speaks the answer. We do not keep them. If you do not tap, nothing is sent.",
      "Photos and camera video never go to the coach.",
      "A link you share has only your score, rating, title and round. Your photo is on the score card only if you choose it.",
    ],
  },
];

export default function DisclaimerPage() {
  return (
    <>
      <PageHeader back={{ href: "/", label: "Home page" }} />
      <main className={`${container} pt-5 pb-16 sm:pt-10`}>
        <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">Safety and disclaimer</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted">Please read this before you exercise with FitScore.</p>
        {sections.map(({ title, points }) => (
          <section key={title} className="mt-9 max-w-[68ch]">
            <h2 className="text-2xl font-black">{title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
