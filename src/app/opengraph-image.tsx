import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/og-fonts";

export const alt = "FitScore: What’s your FitScore? Your phone counts your reps. One score out of 100.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const black = "#111111";
const yellow = "#F6EA5C";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: black,
          color: "#F5F5F5",
          padding: 72,
          fontWeight: 900,
          fontFamily: "Gabarito",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 40 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: yellow }} />
          FitScore
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 120, lineHeight: 0.95, letterSpacing: -4 }}>
          <span>What’s your</span>
          <span style={{ color: yellow }}>FitScore?</span>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#A3A3A3", fontWeight: 400, fontFamily: "Atkinson" }}>
          Your phone counts your reps. One score out of 100, rated for your age.
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
