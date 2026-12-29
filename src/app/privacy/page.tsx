import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PointsPage } from "@/components/points-page";
import { MIN_AGE } from "@/lib/score/levels";

export const metadata: Metadata = {
  title: "Privacy - FitScore",
  description: "What the FitScore website and the FitScore app do with your data. Most of it never leaves your phone.",
};

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-text underline underline-offset-4 hover:text-accent">
    {children}
  </a>
);

const sections = [
  {
    title: "In short",
    points: [
      "There is no account, no advertising and no tracking. We do not know who you are.",
      "The camera video never leaves your phone. It is not recorded.",
      "Your results stay on your phone. Only the coach needs a part of them, and only when you tap it.",
      "We do not sell your data.",
    ],
  },
  {
    title: "What stays on your phone",
    points: [
      "Your age and sex, to pick the right fitness chart.",
      "Your results, your FitScore, your streak, your rest days and your settings.",
      "On the website, a photo from the camera for your score card. You choose if it goes on the card.",
      "On Android, the backup of your own Google account can contain the data of the app. We cannot see this backup. You can turn it off in the settings of your phone.",
    ],
  },
  {
    title: "What is sent, and when",
    points: [
      "When you tap “Hear from your coach” or “Ask a question”: your age, sex, results and spoken question go to our server and to Sarvam AI, which writes and speaks the answer. We do not keep them.",
      <>
        Sarvam AI works on this data for us under its own <Out href="https://www.sarvam.ai/privacy-policy">privacy policy</Out>.
      </>,
      "When you report an answer of the coach in the app: the text of that answer and your reason go to a private channel that only we can read. We use Discord for this. An answer can have your results in it.",
      "To stop misuse of the coach, our server keeps your internet address in its memory for about 10 minutes.",
      <>
        Our website runs on Vercel. Like every web host, Vercel sees technical data such as your internet address when a page opens. See the{" "}
        <Out href="https://vercel.com/legal/privacy-notice">privacy notice of Vercel</Out>.
      </>,
      "When you share: you choose the app and the person. A challenge link has only your score, its rating, your title and the round.",
    ],
  },
  {
    title: "What the app may use",
    points: [
      "Camera: only while you count an exercise.",
      "Microphone: only while you ask the coach a question.",
      "Both are your choice. Without them, you can count by tapping, and hear the coach talk about your result.",
    ],
  },
  {
    title: "Delete your data",
    points: ["In the app: Settings, then “Delete my data”. Or remove the app.", "On the website: clear the data of this site in your browser.", "We have no copy, so there is nothing else to delete."],
  },
  {
    title: "Who we are",
    points: [
      `FitScore is for people aged ${MIN_AGE} and over.`,
      <>
        FitScore is made by one person. For questions about your data, write to <Out href="https://x.com/anujships">@anujships on X</Out>.
      </>,
      "If something here changes, we change this page and the date below.",
      "Last changed: 29 December 2026.",
    ],
  },
];

export default function PrivacyPage() {
  return <PointsPage title="Privacy" intro="This is for the FitScore website and the FitScore app." sections={sections} />;
}
