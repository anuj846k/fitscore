import { Circle, Ellipse, G, Path } from "react-native-svg";
import { FLOOR, limb, toward, type XY } from "@/components/form-guide/draw";
import { colors } from "~/lib/theme";
import type { Frame } from "./moves";

const { ink, paper } = colors;
const line = (...points: XY[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** The hand-drawn figure of the website's form guides, for the phone app. It also cheers, waves and sleeps. */
export function Figure({ frame: { pose, mood, farLeg, farArm, headTurn = 0, footTurn = 0 } }: { frame: Frame }) {
  const { head, shoulder, elbow, wrist, hip, knee, ankle } = pose;
  const [hx, hy] = head;
  const far = ([x, y]: XY): XY => [x - 4, y - 1];
  const neck = toward(head, shoulder, 12);
  const open = mood === "happy";
  const body = [limb(neck, shoulder, 0), limb(shoulder, hip, 2), limb(shoulder, elbow), limb(elbow, wrist, -1.5), limb(hip, knee), limb(knee, ankle, -1.5)].join(" ");
  const arm = farArm ? line(shoulder, farArm.elbow, farArm.wrist) : line(far(shoulder), far(elbow), far(wrist));

  return (
    <G stroke={ink} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <Path d={`${arm} ${farLeg ? line(far(hip), far(farLeg.knee), far(farLeg.ankle)) : ""}`} strokeWidth={2.4} opacity={farArm ? 1 : 0.35} />
      {farLeg && <Ellipse cx={farLeg.ankle[0] - 1} cy={farLeg.ankle[1] - 1} rx={6} ry={2.6} fill={ink} stroke="none" opacity={farArm ? 1 : 0.35} />}
      <Path d={body} strokeWidth={2.8} />
      <Ellipse cx={wrist[0]} cy={wrist[1]} rx={farArm ? 3.4 : 5.5} ry={farArm ? 3.4 : 2.6} fill={ink} stroke="none" />
      {farArm && <Circle cx={farArm.wrist[0]} cy={farArm.wrist[1]} r={3.4} fill={ink} stroke="none" />}
      <G rotation={footTurn} origin={`${ankle[0]}, ${ankle[1]}`}>
        <Ellipse cx={ankle[0] + 3} cy={ankle[1]} rx={6} ry={2.6} fill={ink} stroke="none" />
      </G>
      <G rotation={headTurn} origin={`${hx}, ${hy}`}>
        <Circle cx={hx} cy={hy} r={12} fill={paper} strokeWidth={2.6} />
        {mood === "asleep" ? (
          <>
            {/* Seen from the front: two closed eyes and an open mouth. */}
            <Path strokeWidth={1.8} d={`M${hx - 7},${hy - 1.5} q2.5,3 5,0 M${hx + 2},${hy - 1.5} q2.5,3 5,0`} />
            <Ellipse cx={hx} cy={hy + 5} rx={1.7} ry={2} fill={ink} stroke="none" />
          </>
        ) : (
          <>
            <Ellipse cx={hx + 3} cy={hy - 1} rx={1.5} ry={open ? 2.3 : 1} fill={ink} stroke="none" />
            <Ellipse cx={hx + 8} cy={hy - 1} rx={1.5} ry={open ? 2.3 : 1} fill={ink} stroke="none" />
            <Path strokeWidth={1.6} d={open ? `M${hx + 1},${hy - 6} q2.5,-2 5,0 M${hx + 6.5},${hy - 6} q2.5,-2 5,0` : `M${hx + 1},${hy - 6} l5,2 M${hx + 10},${hy - 6} l-4,2`} />
          </>
        )}
        {mood === "strain" ? (
          <Path strokeWidth={1.4} fill={paper} d={`M${hx + 2},${hy + 5} h8 v3 h-8 z M${hx + 4.5},${hy + 5} v3 M${hx + 7.5},${hy + 5} v3`} />
        ) : (
          open && <Path strokeWidth={1.8} d={`M${hx + 2},${hy + 5} q4,4 8,0`} />
        )}
      </G>
      {mood === "strain" && <Path d={`M${hx - 15},${hy - 12} q-3,5 0,6 q3,-1 0,-6 z`} fill="#6fb7e8" strokeWidth={1} />}
    </G>
  );
}

/** Floor with a few pen strokes under it. */
export function Floor({ from, to }: { from: number; to: number }) {
  const w = to - from;
  return (
    <G stroke={ink} strokeLinecap="round">
      <Path d={`M${from},${FLOOR} L${to},${FLOOR}`} strokeWidth={1.6} />
      <Path d={`M${from + w * 0.1},${FLOOR + 6} l14,0 M${from + w * 0.45},${FLOOR + 6} l22,0 M${from + w * 0.85},${FLOOR + 5} l12,0`} strokeWidth={1} opacity={0.4} />
    </G>
  );
}
