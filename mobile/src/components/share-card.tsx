import type { ComponentRef, ReactNode, Ref } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg from "react-native-svg";
import { shortResult, STEP_NAMES } from "@/components/flow/steps";
import type { Sex } from "@/lib/score/levels";
import { strongest, type Profile, type StepId } from "@/lib/score/plans";
import { Figure, Floor } from "~/components/figure/figure";
import { MOVES, moveOf, type MoveId } from "~/components/figure/moves";
import { LogoMark } from "~/components/ui";
import { isDaily, type DailyResult } from "~/lib/daily";
import { scoreOf, type Test } from "~/lib/saved";
import { SITE_NAME, sharedOf } from "~/lib/sharing";
import { colors, fonts } from "~/lib/theme";
import { challengeName } from "~/lib/words";

/** The card is drawn for this width. Every size on it grows and shrinks with the real width. */
const DRAWN_WIDTH = 360;
const ink = colors["on-accent"];

/** The moment of each exercise that shows it best (see moves.ts). */
const BEST_MOMENT: Partial<Record<StepId, number>> = { pushups: 1, squats: 1, highknees: 0, plank: 0 };

type Props = { width: number; ref: Ref<ComponentRef<typeof View>> };

/** The picture that people share after a FitScore test. */
export function ScoreShareCard({ test, profile, width, ref }: Props & { test: Test; profile: Profile }) {
  const k = width / DRAWN_WIDTH;
  const { score, rating, type } = sharedOf(test, profile);
  const { parts } = scoreOf(test.values, profile);
  const best = strongest(parts)?.step;
  return (
    <Frame width={width} back={colors.bg} ref={ref}>
      <View style={{ height: 196 * k, backgroundColor: colors.paper }}>
        <Drawing move={isDaily(best) ? moveOf(best, profile.sex) : "cheer"} depth={(best && BEST_MOMENT[best]) ?? 0} top={30 * k} />
        <Brand k={k} color={ink} />
      </View>
      <View style={{ flex: 1, padding: 20 * k, paddingTop: 14 * k, justifyContent: "space-between" }}>
        <Word k={k} size={34} font={fonts.black} color={colors.accent}>{type}</Word>
        <View style={[styles.line, { gap: 8 * k }]}>
          <Word k={k} size={84} font={fonts.black} color={colors.text}>{String(score)}</Word>
          <View style={{ paddingBottom: 10 * k }}>
            <Word k={k} size={20} font={fonts.title} color={colors.muted}>/100</Word>
            <Word k={k} size={20} font={fonts.title} color={colors.text}>{rating}</Word>
          </View>
        </View>
        <View style={styles.spread}>
          {parts.map(({ step, result }) => (
            <View key={step}>
              <Word k={k} size={11} font={fonts.bold} color={colors.muted}>{STEP_NAMES[step]}</Word>
              <Word k={k} size={20} font={fonts.title} color={colors.text}>{shortResult(result.metric, result.value)}</Word>
            </View>
          ))}
        </View>
        <Footer k={k} words={score === 100 ? "Match it." : "Beat it."} color={colors.accent} quiet={colors.muted} />
      </View>
    </Frame>
  );
}

/** The picture that people share after the daily challenge. */
export function DailyShareCard({ result, days, sex, width, ref }: Props & { result: DailyResult; days: number; sex: Sex }) {
  const k = width / DRAWN_WIDTH;
  return (
    <Frame width={width} back={colors.accent} ref={ref}>
      <View style={{ height: 262 * k }}>
        <Drawing move="cheer" depth={0.8} top={22 * k} />
        <Brand k={k} color={ink} onYellow />
      </View>
      <View style={{ flex: 1, padding: 20 * k, paddingTop: 8 * k, justifyContent: "space-between" }}>
        <View>
          <Word k={k} size={44} font={fonts.black} color={ink}>{challengeName(result.exercise, result.value)}</Word>
          <Word k={k} size={17} font={fonts.bold} color={colors["on-accent-muted"]}>{days > 1 ? `${days} days in a row` : "Day 1 of a new streak"}</Word>
        </View>
        <Footer k={k} words="Your turn." color={ink} quiet={colors["on-accent-muted"]} />
      </View>
    </Frame>
  );
}

function Frame({ width, back, ref, children }: Props & { back: string; children: ReactNode }) {
  return (
    // Android would leave out a view without its own drawing, and then there is nothing to make a picture of.
    <View ref={ref} collapsable={false} testID="share-card" style={{ width, height: width * 1.25, backgroundColor: back, overflow: "hidden" }}>
      {children}
    </View>
  );
}

function Drawing({ move: id, depth, top }: { move: MoveId; depth: number; top: number }) {
  const move = MOVES[id];
  const [x, , width] = move.viewBox.split(" ").map(Number);
  return (
    <View style={[StyleSheet.absoluteFill, { top, bottom: 4 }]}>
      <Svg width="100%" height="100%" viewBox={move.viewBox} preserveAspectRatio="xMidYMax meet">
        <Floor from={x} to={x + width} />
        <Figure frame={move.frame(depth)} />
      </Svg>
    </View>
  );
}

function Brand({ k, color, onYellow }: { k: number; color: string; onYellow?: boolean }) {
  return (
    <View style={{ position: "absolute", top: 16 * k, left: 20 * k, flexDirection: "row", alignItems: "center", gap: 8 * k }}>
      <LogoMark size={26 * k} onYellow={onYellow} />
      <Word k={k} size={18} font={fonts.title} color={color}>FitScore</Word>
    </View>
  );
}

function Footer({ k, words, color, quiet }: { k: number; words: string; color: string; quiet: string }) {
  return (
    <View style={styles.spread}>
      <Word k={k} size={28} font={fonts.hand} color={color}>{words}</Word>
      <Word k={k} size={12} font={fonts.bold} color={quiet}>{SITE_NAME}</Word>
    </View>
  );
}

/** Text of a fixed size: the picture must look the same with every font size setting. */
function Word({ k, size, font, color, children }: { k: number; size: number; font: string; color: string; children: string }) {
  return (
    <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: font, fontSize: size * k, lineHeight: size * k * 1.12, color }}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "flex-end" },
  spread: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
});
