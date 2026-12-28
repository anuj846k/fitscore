import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scoreRating } from "@/components/flow/steps";
import { strongest } from "@/lib/score/plans";
import { ExerciseRow } from "~/components/exercise-row";
import { Button, RoundButton, Txt } from "~/components/ui";
import { beats, scoreOf } from "~/lib/saved";
import { againstRival } from "~/lib/sharing";
import { useSaved } from "~/lib/store";
import { colors, fonts, GUTTER } from "~/lib/theme";

const COUNT_UP_MS = 1100;

/** Counts up from 0 to the score. */
function useCountUp(to: number) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const from = Date.now();
    let raf = 0;
    const tick = () => {
      const t = Math.min(1, (Date.now() - from) / COUNT_UP_MS);
      setShown(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return shown;
}

/** The result of the last FitScore test. */
export default function Score() {
  const insets = useSafeAreaInsets();
  const { profile, tests } = useSaved();
  const test = tests.at(-1);
  const shown = useCountUp(test?.score ?? 0);
  if (!test || !profile) return <Redirect href="/" />;

  const { score, values, rival } = test;
  const rating = scoreRating(score);
  const { parts } = scoreOf(values, profile);
  const type = strongest(parts)?.title ?? "The All-rounder";
  const before = tests.at(-2);
  const change = before ? score - before.score : 0;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 8 }]} showsVerticalScrollIndicator={false}>
        <RoundButton name="close" label="Close" onPress={() => router.dismissTo("/")} />
        <View>
          <Txt kind="heading">Your FitScore</Txt>
          <View accessible accessibilityLabel={`${score} out of 100. ${rating}`} style={styles.line}>
            <Txt maxFontSizeMultiplier={1} style={styles.score} testID="fitscore">{shown}</Txt>
            <View style={styles.side}>
              <Txt kind="heading" color={colors.muted}>/100</Txt>
              <Txt kind="heading">{rating}</Txt>
            </View>
          </View>
          <Txt>
            {type}. Scored for {profile.sex === "man" ? "men" : "women"} aged {profile.age}.{before ? ` Last time: ${before.score} (${change >= 0 ? "+" : ""}${change}).` : ""}
          </Txt>
        </View>
        {rival !== undefined && (
          <View style={[styles.rival, beats(score, rival) && { backgroundColor: colors.accent, borderColor: colors.accent }]}>
            <Txt kind="strong" color={beats(score, rival) ? colors["on-accent"] : colors.text}>{againstRival(score, rival)}</Txt>
          </View>
        )}
        <View style={styles.rows}>
          {parts.map((part) => (
            <ExerciseRow key={part.step} part={part} />
          ))}
        </View>
        <Txt kind="small">FitScore is a fitness score to track your progress. It is not a medical check.</Txt>
      </ScrollView>
      <View style={[styles.buttons, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button label="Challenge a friend" onPress={() => router.push("/share")} />
        <Button look="plain" label="Ask your coach" onPress={() => router.dismissTo("/coach")} style={styles.second} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, width: "100%", maxWidth: 560, alignSelf: "center" },
  page: { gap: 20, paddingHorizontal: GUTTER, paddingBottom: 20 },
  line: { flexDirection: "row", alignItems: "flex-end", gap: 12, marginTop: 4 },
  score: { fontFamily: fonts.black, fontSize: 132, lineHeight: 132, letterSpacing: -4, color: colors.accent, fontVariant: ["tabular-nums"] },
  side: { paddingBottom: 18, flexShrink: 1 },
  rival: { borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, paddingHorizontal: 16, paddingVertical: 14 },
  rows: { gap: 10 },
  buttons: { gap: 4, paddingHorizontal: GUTTER, paddingTop: 12 },
  second: { minHeight: 48 },
});
