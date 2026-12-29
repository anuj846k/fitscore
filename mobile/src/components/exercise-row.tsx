import { StyleSheet, View } from "react-native";
import { describe, shortResult, STEP_NAMES } from "@/components/flow/steps";
import type { ScoredPart } from "@/lib/score/plans";
import { RATINGS } from "@/lib/score/rate";
import { colors } from "~/lib/theme";
import { Card, Txt } from "./ui";

/** One exercise of the test: the result, its rating on five steps, and the next goal. */
export function ExerciseRow({ part: { step, result, rated } }: { part: ScoredPart }) {
  const level = RATINGS.indexOf(rated.rating);
  return (
    <Card style={styles.card}>
      <View style={styles.line}>
        <Txt kind="heading">{STEP_NAMES[step]}</Txt>
        <Txt kind="strong">{rated.points} / 100</Txt>
      </View>
      <View style={styles.steps} aria-hidden>
        {RATINGS.map((name, i) => (
          <View key={name} style={[styles.step, i <= level && { backgroundColor: colors.accent }]} />
        ))}
      </View>
      <Txt color={colors.text}>
        {describe(step, result)}: {rated.rating}
      </Txt>
      {rated.next && (
        <Txt kind="small">
          Next goal: {shortResult(result.metric, rated.next.value)} for {rated.next.rating}.
        </Txt>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8, padding: 16 },
  line: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  steps: { flexDirection: "row", gap: 3 },
  step: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.line },
});
