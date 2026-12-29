import { StyleSheet, useWindowDimensions, View } from "react-native";
import { streak, weekOf, type DayState } from "~/lib/daily";
import { useSaved } from "~/lib/store";
import { colors, fonts } from "~/lib/theme";
import { useToday } from "~/lib/use-today";
import { Txt } from "./ui";

const WEEKS = 5;
/** On a narrower screen, the dots go under the words. */
const SIDE_BY_SIDE = 360;
const ink = colors["on-accent"];

const MARKS: Record<DayState, object> = {
  done: { backgroundColor: ink, borderColor: ink },
  today: { borderColor: ink },
  rest: { width: 12, height: 4, borderWidth: 0, borderRadius: 2, backgroundColor: "#00000066" },
  missed: { borderColor: "#00000055" },
  open: { borderColor: "transparent", backgroundColor: "#0000001a" },
};

/** The streak and the last five weeks, one dot for each day. */
export function StreakMap() {
  const { daily, restDays } = useSaved();
  const narrow = useWindowDimensions().width < SIDE_BY_SIDE;
  const today = useToday();
  const days = streak(daily, restDays, today);
  const total = daily.length;
  const weeks = Array.from({ length: WEEKS }, (_, i) => weekOf(today, daily, restDays, WEEKS - 1 - i));

  return (
    <View style={[styles.card, narrow && styles.stacked]}>
      <View style={narrow ? null : styles.words}>
        <Txt maxFontSizeMultiplier={1.1} style={styles.number} testID="days">{days}</Txt>
        <Txt kind="strong" color={ink}>{days === 1 ? "day in a row" : "days in a row"}</Txt>
        <Txt kind="small" color={colors["on-accent-muted"]}>{total === 1 ? "1 challenge done" : `${total} challenges done`}</Txt>
      </View>
      <View accessible accessibilityRole="image" accessibilityLabel={`The last ${WEEKS} weeks: ${weeks.flat().filter((d) => d.state === "done").length} days done.`} style={styles.map}>
        {weeks.map((week) => (
          <View key={week[0].date} style={styles.week}>
            {week.map(({ date, state }) => (
              <View key={date} style={styles.cell}>
                <View style={[styles.dot, MARKS[state]]} />
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 16, backgroundColor: colors.accent, borderRadius: 28, padding: 20 },
  stacked: { flexDirection: "column", alignItems: "flex-start" },
  words: { flex: 1 },
  number: { fontFamily: fonts.black, fontSize: 84, lineHeight: 84, letterSpacing: -2, color: ink, fontVariant: ["tabular-nums"] },
  map: { gap: 4 },
  week: { flexDirection: "row", gap: 4 },
  cell: { width: 20, height: 20, alignItems: "center", justifyContent: "center" },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2.5 },
});
