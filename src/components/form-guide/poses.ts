import type { Pose, XY } from "./draw.ts";

/* Proportions in every scene: torso 62, thigh 42, shin 42, upper arm 26, forearm 26, head radius 12. */

export const PUSHUP: Record<"toes" | "knees", { up: Pose; down: Pose }> = {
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

// Standing figures use shorter limbs (torso 40, thigh 27, shin 27, arm 18 + 18), about 5 heads tall,
// so they do not look stretched next to the head.
export const SQUAT = {
  stand: { head: [196, 37], shoulder: [192, 54], elbow: [210, 56], wrist: [228, 58], hip: [192, 94], knee: [193, 121], ankle: [193, 148] } as Pose,
  bottom: { head: [206, 70], shoulder: [198, 86], elbow: [216, 88], wrist: [234, 90], hip: [180, 121], knee: [206, 123], ankle: [193, 148] } as Pose,
};

/** One leg, from standing (0) to the knee at hip height (1). The foot hangs under the knee. */
export function legAt(lift: number): Pick<Pose, "knee" | "ankle"> {
  const [hx, hy] = SQUAT.stand.hip;
  const turn = lift * 1.42;
  const knee: XY = [hx + 27 * Math.sin(turn), hy + 27 * Math.cos(turn)];
  return { knee, ankle: [knee[0] - 5 * lift, knee[1] + 27] };
}

export const PLANK = {
  good: { head: [272, 113], shoulder: [250, 122], elbow: [250, 148], wrist: [276, 148], hip: [189, 132], knee: [147, 139], ankle: [106, 146] } as Pose,
  sag: { head: [272, 113], shoulder: [250, 122], elbow: [250, 148], wrist: [276, 148], hip: [189, 146], knee: [147, 145], ankle: [106, 146] } as Pose,
};

export const PULLUP = {
  hang: { head: [242, 47], shoulder: [230, 58], elbow: [230, 40], wrist: [230, 22], hip: [229, 98], knee: [227, 125], ankle: [202, 116] } as Pose,
  top: { head: [241, 12], shoulder: [232, 30], elbow: [214, 30], wrist: [230, 22], hip: [230, 70], knee: [228, 97], ankle: [203, 88] } as Pose,
};

/** One typical position for each exercise, for the share card when there is no photo. */
export const CARD_POSES: Record<string, Pose> = {
  pushups: PUSHUP.toes.down,
  squats: SQUAT.bottom,
  pullups: PULLUP.top,
  plank: PLANK.good,
  highknees: SQUAT.stand,
  cardio: SQUAT.stand,
};
