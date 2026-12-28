import * as Haptics from "expo-haptics";
import { useId, useState } from "react";
import { StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import { Txt } from "~/components/ui";
import { colors } from "~/lib/theme";
import { Figure, Floor } from "./figure";
import { MOVES, type MoveId } from "./moves";
import { usePuppet } from "./use-puppet";

/** What the figure says after each rep that people make it do. The last one stays. */
const SAYS: Partial<Record<MoveId, string[]>> = {
  plank: ["Hey! Hips up!", "Stop that!", "Your turn."],
  sleep: ["Mmh?", "Five more minutes…", "Zzz"],
  cheer: ["Woohoo!", "Again!", "Yes!"],
  wave: ["Hi!", "Hi again!", "OK, let’s go."],
};
const COUNTING = ["One!", "Two!", "Three!", "Phew. Your turn!"];

type Props = {
  move: MoveId;
  /** What the figure says before people touch it. */
  words?: string;
  /** Without paper, on a yellow screen. */
  bare?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** The height for a page with more under the figure. On a small phone it is smaller, so the buttons stay free. */
export const useStageSize = () => ({ height: Math.min(236, Math.max(170, useWindowDimensions().height * 0.28)) });

/** The figure on squared paper. People can pull it down or tap it. */
export function Stage({ move: id, words, bare = false, style }: Props) {
  const move = MOVES[id];
  const narrow = useWindowDimensions().width < 360;
  const squares = useId();
  const [reps, setReps] = useState(0);
  const { depth, handlers } = usePuppet(move.beats, () => {
    setReps((n) => n + 1);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  });
  const [x, , width, height] = move.viewBox.split(" ").map(Number);
  const lines = SAYS[id] ?? COUNTING;
  const says = reps === 0 ? words : lines[Math.min(reps, lines.length) - 1];

  return (
    <View
      {...handlers}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${move.label}.${says ? ` It says: ${says}` : ""}`}
      testID="figure"
      style={[styles.stage, bare ? null : styles.paper, style]}
    >
      {!bare && (
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <Pattern id={squares} width={24} height={24} patternUnits="userSpaceOnUse">
              <Path d="M24 0H0V24" stroke="#4c5a69" strokeOpacity={0.12} strokeWidth={1} fill="none" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${squares})`} />
        </Svg>
      )}
      <View pointerEvents="none" style={styles.drawing}>
        <Svg width="100%" height="100%" viewBox={move.viewBox} preserveAspectRatio="xMidYMax meet">
          <Floor from={x} to={x + width} />
          <Figure frame={move.frame(depth)} />
        </Svg>
      </View>
      {/* A standing figure is in the middle, so its words stay on the left. */}
      {says && (
        <Txt kind="hand" style={[styles.says, { maxWidth: height > 130 ? "36%" : "70%" }, narrow && styles.saysSmall]}>
          {says}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { overflow: "hidden", minHeight: 170, userSelect: "none" },
  paper: { backgroundColor: colors.paper, borderRadius: 28 },
  drawing: { ...StyleSheet.absoluteFill, top: 26, bottom: 8 },
  says: { position: "absolute", top: 12, left: 20, transform: [{ rotate: "-2deg" }] },
  saysSmall: { left: 14, fontSize: 22, lineHeight: 25 },
});
