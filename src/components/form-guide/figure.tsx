import { FLOOR, INK, limb, PAPER, points, RED, toward, YELLOW, type Pose, type XY } from "./draw";

type FigureProps = {
  pose: Pose;
  /** Gritted teeth, frown and a sweat drop. */
  strain: boolean;
  /** Rotation of the hand and foot ovals, in degrees. */
  handTurn?: number;
  footTurn?: number;
  /** The far leg, when it is not in the same place as the near one. */
  farLeg?: Pick<Pose, "knee" | "ankle">;
};

/** A hand-drawn stick figure facing right, in the style of the B1 stickman videos. */
export function Figure({ pose, strain, handTurn = 0, footTurn = 0, farLeg }: FigureProps) {
  const { head, shoulder, elbow, wrist, hip, knee, ankle } = pose;
  const far = (p: XY): XY => [p[0] - 4, p[1] - 1];
  const neck = toward(head, shoulder, 12);
  const [hx, hy] = head;

  return (
    <g stroke={INK} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <g opacity="0.35" strokeWidth="2.4">
        <polyline points={points(far(shoulder), far(elbow), far(wrist))} />
        {farLeg && (
          <>
            <polyline points={points(far(hip), far(farLeg.knee), far(farLeg.ankle))} />
            <ellipse cx={farLeg.ankle[0] - 1} cy={farLeg.ankle[1] - 1} rx="6" ry="2.6" fill={INK} stroke="none" />
          </>
        )}
      </g>

      <g strokeWidth="2.8">
        <path d={limb(neck, shoulder, 0)} />
        <path d={limb(shoulder, hip, 2)} />
        <path d={limb(shoulder, elbow)} />
        <path d={limb(elbow, wrist, -1.5)} />
        <path d={limb(hip, knee)} />
        <path d={limb(knee, ankle, -1.5)} />
      </g>

      <ellipse cx={wrist[0]} cy={wrist[1]} rx="5.5" ry="2.6" fill={INK} stroke="none" transform={`rotate(${handTurn} ${wrist[0]} ${wrist[1]})`} />
      <ellipse cx={ankle[0] + 3} cy={ankle[1]} rx="6" ry="2.6" fill={INK} stroke="none" transform={`rotate(${footTurn} ${ankle[0]} ${ankle[1]})`} />

      <circle cx={hx} cy={hy} r="12" fill={PAPER} strokeWidth="2.6" />
      <ellipse cx={hx + 3} cy={hy - 1} rx="1.5" ry={strain ? 1 : 2.3} fill={INK} stroke="none" />
      <ellipse cx={hx + 8} cy={hy - 1} rx="1.5" ry={strain ? 1 : 2.3} fill={INK} stroke="none" />
      <path
        strokeWidth="1.6"
        d={strain ? `M${hx + 1},${hy - 6} l5,2 M${hx + 10},${hy - 6} l-4,2` : `M${hx + 1},${hy - 6} q2.5,-2 5,0 M${hx + 6.5},${hy - 6} q2.5,-2 5,0`}
      />
      {strain ? (
        <path strokeWidth="1.4" fill={PAPER} d={`M${hx + 2},${hy + 5} h8 v3 h-8 z M${hx + 4.5},${hy + 5} v3 M${hx + 7.5},${hy + 5} v3`} />
      ) : (
        <path strokeWidth="1.8" d={`M${hx + 2},${hy + 5} q4,4 8,0`} />
      )}
      <path d={`M${hx - 15},${hy - 12} q-3,5 0,6 q3,-1 0,-6 z`} fill="#6fb7e8" strokeWidth="1" opacity={strain ? 1 : 0} />
    </g>
  );
}

/** Floor with a few pen strokes under it. */
export function Floor({ from, to }: { from: number; to: number }) {
  const w = to - from;
  return (
    <g stroke={INK} strokeLinecap="round">
      <path d={`M${from},${FLOOR} L${to},${FLOOR}`} strokeWidth="1.6" />
      <path d={`M${from + w * 0.1},${FLOOR + 6} l14,0 M${from + w * 0.45},${FLOOR + 6} l22,0 M${from + w * 0.85},${FLOOR + 5} l12,0`} strokeWidth="1" opacity="0.4" />
    </g>
  );
}

/** Handwritten note. */
export function Note({ x, y, children, color = INK, opacity = 1, size = 16 }: { x: number; y: number; children: string; color?: string; opacity?: number; size?: number }) {
  return (
    <text x={x} y={y} fontFamily="var(--font-hand)" fontSize={size} fill={color} opacity={opacity}>
      {/* Safari cuts the last handwritten letter without some room after it. */}
      {`${children}\u00a0`}
    </text>
  );
}

/** Marker arc that shows the angle at a joint. */
export function AngleMark({ at, a, b, opacity, sweep = 0 }: { at: XY; a: XY; b: XY; opacity: number; sweep?: 0 | 1 }) {
  const p = toward(at, a, 15);
  const q = toward(at, b, 15);
  return (
    <path d={`M${p[0]},${p[1]} A15,15 0 0 ${sweep} ${q[0]},${q[1]}`} fill="none" stroke={YELLOW} strokeWidth="3.5" strokeLinecap="round" opacity={opacity} />
  );
}

/** Red dashed guide line. */
export function GuideLine({ a, b, opacity = 0.75 }: { a: XY; b: XY; opacity?: number }) {
  return <path d={limb(a, b, 0)} stroke={RED} strokeWidth="2" strokeDasharray="6 5" fill="none" opacity={opacity} />;
}
