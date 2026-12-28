import { StyleSheet, View } from "react-native";
import { EXERCISES } from "@/lib/pose/exercises";
import type { DailyExercise } from "~/lib/daily";
import { useSaved } from "~/lib/store";
import { colors } from "~/lib/theme";
import { amount } from "~/lib/words";
import { Txt } from "./ui";

/** More bars than this are too thin to read. */
const MOST = 8;
const HEIGHT = 40;

/** One exercise: the best result, and a bar for each of the last ones. The best bar is bright. */
export function ExerciseHistory({ exercise }: { exercise: DailyExercise }) {
  const { daily, tests } = useSaved();
  const results = [...daily.filter((d) => d.exercise === exercise).map(({ date, value }) => ({ date, value })), ...tests.map((t) => ({ date: t.date, value: t.values[exercise] ?? 0 }))].sort((a, b) => a.date.localeCompare(b.date));
  const best = Math.max(0, ...results.map((r) => r.value));
  const shown = results.slice(-MOST);
  const { name } = EXERCISES[exercise];

  return (
    <View accessible accessibilityLabel={best ? `${name}. Best: ${amount(exercise, best)}. Last: ${shown.map((r) => amount(exercise, r.value)).join(", ")}` : `${name}. Not done yet`} style={styles.row}>
      <View style={styles.words}>
        <Txt kind="strong">{name}</Txt>
        <Txt kind="small">{best ? `Best: ${amount(exercise, best)}` : "Not yet"}</Txt>
      </View>
      <View style={styles.bars}>
        {shown.map(({ date, value }, i) => (
          <View key={`${date}-${i}`} style={[styles.bar, { height: best ? Math.max(3, (HEIGHT * value) / best) : 3, backgroundColor: value === best ? colors.accent : colors["step-2"] }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 16, minHeight: HEIGHT + 4 },
  words: { flexShrink: 0 },
  bars: { flexDirection: "row", alignItems: "flex-end", gap: 4, borderBottomWidth: 1, borderBottomColor: colors.line },
  bar: { width: 14, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
});
