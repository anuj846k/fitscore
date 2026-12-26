import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Caveat, Gabarito } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// Gabarito: heavy, round and compact, so big numbers read like a scoreboard.
const gabarito = Gabarito({
  subsets: ["latin"],
  weight: ["800", "900"],
  variable: "--font-gabarito",
  display: "swap",
});

// Atkinson Hyperlegible Next: made for easy reading, which helps on a phone mid-workout.
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
});

// Caveat: handwriting for the notes on the hand-drawn form guides.
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  applicationName: "FitScore",
  title: "FitScore | What’s your fitness score?",
  description:
    "Your phone camera counts your reps at home or in the gym. One score out of 100, rated for your age.",
};

export const viewport: Viewport = {
  themeColor: "#111111",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${gabarito.variable} ${atkinson.variable} ${caveat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
