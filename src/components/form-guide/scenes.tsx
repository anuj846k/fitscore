import type { ReactNode } from "react";
import { fadeIn, FLOOR, INK, mix, RED, type Pose, type XY } from "./draw";
import { AngleMark, Figure, Floor, GuideLine, Note } from "./figure";

export type Scene = {
  viewBox: string;
  /** End of the first hold, end of the move, end of the second hold (see depthAt). */
  beats: [number, number, number];
  label: string;
  /** Position shown when the visitor asks for less motion (0 = start, 1 = end). */
  still?: number;
  render: (depth: number) => ReactNode;
};

/* Proportions in every scene: torso 62, thigh 42, shin 42, upper arm 26, forearm 26, head radius 12. */

const PUSHUP: Record<"toes" | "knees", { up: Pose; down: Pose }> = {
  // The toes (or knees) stay put and the body turns around them, like a real push-up.
  toes: {
    up: { head: [283, 86], shoulder: [262, 96], elbow: [262, 122], wrist: [262, 148], hip: [203, 116], knee: [164, 130], ankle: [124, 143] },
    down: { head: [287, 101], shoulder: [266, 111], elbow: [246, 128], wrist: [262, 148], hip: [205, 125], knee: [165, 134], ankle: [124, 143] },
  },
  knees: {
    up: { head: [283, 86], shoulder: [262, 96], elbow: [262, 122], wrist: [262, 148], hip: [208, 126], knee: [171, 147], ankle: [135, 125] },
    down: { head: [290, 101], shoulder: [269, 111], elbow: [248, 126], wrist: [262, 148], hip: [211, 133], knee: [171, 147], ankle: [135, 125] },
  },
};

function pushupScene(style: "toes" | "knees"): Scene {
  const { up, down } = PUSHUP[style];
  return {
    viewBox: "96 56 224 112",
    beats: [0.18, 0.5, 0.66],
    label: `a correct push-up from the ${style}`,
    render(depth) {
      const pose = mix(up, down, depth);
      const from = style === "toes" ? pose.ankle : pose.knee;
      const shift = (p: XY): XY => [p[0], p[1] - 9];
      return (
        <>
          <Floor from={96} to={320} />
          <GuideLine a={shift(from)} b={shift(pose.shoulder)} />
          <Note x={(from[0] + pose.shoulder[0]) / 2 - 30} y={(from[1] + pose.shoulder[1]) / 2 - 22} color={RED}>
            straight line
          </Note>
          <Figure pose={pose} strain={depth > 0.6} footTurn={style === "toes" ? -55 : -20} />
          <AngleMark at={pose.elbow} a={pose.shoulder} b={pose.wrist} opacity={fadeIn(depth, 0.6)} />
          <Note x={pose.elbow[0] - 42} y={pose.elbow[1] + 17} opacity={fadeIn(depth, 0.6)}>
            ~90°
          </Note>
        </>
      );
    },
  };
}

// Standing figures use shorter limbs (torso 40, thigh 27, shin 27, arm 18 + 18), about 5 heads tall,
// so they do not look stretched next to the head.
const SQUAT = {
  stand: { head: [196, 37], shoulder: [192, 54], elbow: [210, 56], wrist: [228, 58], hip: [192, 94], knee: [193, 121], ankle: [193, 148] } as Pose,
  bottom: { head: [206, 70], shoulder: [198, 86], elbow: [216, 88], wrist: [234, 90], hip: [180, 121], knee: [206, 123], ankle: [193, 148] } as Pose,
};

const squats: Scene = {
  viewBox: "110 18 192 142",
  beats: [0.2, 0.45, 0.6],
  label: "a correct squat",
  render(depth) {
    const pose = mix(SQUAT.stand, SQUAT.bottom, depth);
    return (
      <>
        <Floor from={110} to={302} />
        <Figure pose={pose} strain={depth > 0.6} />
        <Note x={120} y={110} color={RED} opacity={fadeIn(depth, 0.8)}>
          thighs level
        </Note>
        <Note x={208} y={42} color={RED} opacity={1 - fadeIn(depth, 0, 0.2)}>
          all the way up
        </Note>
        <Note x={118} y={40} size={20}>
          60 s
        </Note>
      </>
    );
  },
};

/** One leg, from standing (0) to the knee at hip height (1). The foot hangs under the knee. */
function legAt(lift: number): Pick<Pose, "knee" | "ankle"> {
  const [hx, hy] = SQUAT.stand.hip;
  const turn = lift * 1.42;
  const knee: XY = [hx + 27 * Math.sin(turn), hy + 27 * Math.cos(turn)];
  return { knee, ankle: [knee[0] - 5 * lift, knee[1] + 27] };
}

const highknees: Scene = {
  viewBox: "110 18 192 142",
  beats: [0.15, 0.5, 0.65],
  label: "high knees, one leg after the other",
  still: 0,
  render(depth) {
    // First half of the move: the near foot goes down. Second half: the far knee comes up.
    const near = Math.max(0, 1 - 2 * depth);
    const far = Math.max(0, 2 * depth - 1);
    const pose: Pose = { ...SQUAT.stand, elbow: [186, 71], wrist: [203, 68], ...legAt(near) };
    const up = fadeIn(Math.max(near, far), 0.7);
    return (
      <>
        <Floor from={110} to={302} />
        <GuideLine a={[198, 92]} b={[252, 92]} opacity={0.75 * up} />
        <Figure pose={pose} strain={false} farLeg={legAt(far)} />
        <Note x={226} y={84} color={RED} opacity={up}>
          hip height
        </Note>
        <Note x={118} y={40} size={20}>
          2 min
        </Note>
      </>
    );
  },
};

const treadmill: Scene = {
  viewBox: "110 18 192 142",
  beats: [0.02, 0.5, 0.52],
  label: "a run on a treadmill",
  render(depth) {
    const pose: Pose = { ...SQUAT.stand, elbow: [186, 71], wrist: [203, 68], ...legAt(0.6 * depth) };
    return (
      <>
        <g transform="translate(0 7)">
          <Floor from={110} to={302} />
        </g>
        {/* The belt, the post, the screen and the handle */}
        <g stroke={INK} strokeLinecap="round" fill="none">
          <path d="M150,152 L250,152" strokeWidth="5" />
          <path d="M246,150 L258,82" strokeWidth="2.6" />
          <path d="M250,82 L270,74" strokeWidth="5" />
          <path d="M256,94 L230,96" strokeWidth="2.6" />
        </g>
        <Figure pose={pose} strain={false} farLeg={legAt(0.6 * (1 - depth))} />
        <Note x={118} y={40} size={20}>
          1.5 miles
        </Note>
      </>
    );
  },
};

const PLANK = {
  good: { head: [272, 113], shoulder: [250, 122], elbow: [250, 148], wrist: [276, 148], hip: [189, 132], knee: [147, 139], ankle: [106, 146] } as Pose,
  sag: { head: [272, 113], shoulder: [250, 122], elbow: [250, 148], wrist: [276, 148], hip: [189, 146], knee: [147, 145], ankle: [106, 146] } as Pose,
};

const plank: Scene = {
  viewBox: "92 70 220 98",
  beats: [0.45, 0.55, 0.85],
  label: "a correct plank, and what stops the timer",
  still: 0,
  render(depth) {
    const pose = mix(PLANK.good, PLANK.sag, depth);
    const good = 1 - fadeIn(depth, 0, 0.3);
    const bad = fadeIn(depth, 0.6);
    return (
      <>
        <Floor from={92} to={312} />
        <GuideLine a={[106, 137]} b={[250, 113]} opacity={0.75 * good} />
        <Note x={104} y={100} color={RED} opacity={good}>
          straight line: timer runs
        </Note>
        <Note x={104} y={100} color={RED} opacity={bad}>
          hips dropped: timer stops
        </Note>
        <Figure pose={pose} strain={depth > 0.5} handTurn={0} footTurn={-55} />
      </>
    );
  },
};

const PULLUP = {
  hang: { head: [242, 47], shoulder: [230, 58], elbow: [230, 40], wrist: [230, 22], hip: [229, 98], knee: [227, 125], ankle: [202, 116] } as Pose,
  top: { head: [241, 12], shoulder: [232, 30], elbow: [214, 30], wrist: [230, 22], hip: [230, 70], knee: [228, 97], ankle: [203, 88] } as Pose,
};

const pullups: Scene = {
  viewBox: "154 -8 160 160",
  beats: [0.2, 0.5, 0.64],
  label: "a correct pull-up",
  render(depth) {
    const pose = mix(PULLUP.hang, PULLUP.top, depth);
    return (
      <>
        <Floor from={160} to={300} />
        {/* The bar and its posts */}
        <g stroke={INK} strokeLinecap="round" fill="none">
          <path d={`M182,${FLOOR} L182,22 M284,${FLOOR} L284,22`} strokeWidth="2" opacity="0.5" />
          <path d="M176,22 L290,22" strokeWidth="4" />
        </g>
        <Figure pose={pose} strain={depth > 0.5} handTurn={90} footTurn={-20} />
        <Note x={256} y={10} color={RED} opacity={fadeIn(depth, 0.8)}>
          chin over
        </Note>
        <Note x={164} y={74} color={RED} opacity={1 - fadeIn(depth, 0, 0.2)}>
          arms straight
        </Note>
      </>
    );
  },
};

export const SCENES = {
  "pushups-toes": pushupScene("toes"),
  "pushups-knees": pushupScene("knees"),
  squats,
  highknees,
  treadmill,
  plank,
  pullups,
};

export type SceneId = keyof typeof SCENES;

/** One typical position for each exercise, for the share card when there is no photo. */
export const CARD_POSES: Record<string, Pose> = {
  pushups: PUSHUP.toes.down,
  squats: SQUAT.bottom,
  pullups: PULLUP.top,
  plank: PLANK.good,
  highknees: SQUAT.stand,
  cardio: SQUAT.stand,
};
