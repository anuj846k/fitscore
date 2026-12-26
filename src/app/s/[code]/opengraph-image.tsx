import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/og-fonts";
import { decodeShare } from "@/lib/share";

export const alt = "A FitScore result";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const black = "#111111";
const yellow = "#F6EA5C";
const grey = "#A3A3A3";

/** The preview picture X, WhatsApp, Facebook and LinkedIn show for a shared result. */
export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const shared = decodeShare((await params).code);
  const score = shared?.score ?? 0;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: black, color: "#F5F5F5", padding: 72, fontWeight: 900, fontFamily: "Gabarito" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 40 }}>
            <div style={{ display: "flex", width: 56, height: 56, borderRadius: 14, background: yellow }} />
            FitScore
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 84, color: yellow, letterSpacing: -2 }}>{shared?.type ?? "FitScore"}</div>
            <div style={{ display: "flex", fontSize: 34, color: grey, fontWeight: 400, fontFamily: "Atkinson", marginTop: 12 }}>
              {shared ? `Rated ${shared.rating.toLowerCase()} for their age` : "Your fitness score out of 100"}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 44, color: yellow }}>{score === 100 ? "Match it." : "Beat it."}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "center" }}>
          <div style={{ display: "flex", fontSize: 300, lineHeight: 1, letterSpacing: -12 }}>{score}</div>
          <div style={{ display: "flex", fontSize: 48, color: grey }}>/100</div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
