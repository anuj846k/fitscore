import { StyleSheet, View } from "react-native";
import type { Test } from "~/lib/saved";
import { colors } from "~/lib/theme";
import { Txt } from "./ui";

const HEIGHT = 112;
/** More bars than this are too thin to read on a phone. */
const MOST = 6;

const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** One bar for each of the last tests, from 0 to 100. The newest one is bright. */
export function ScoreChart({ tests }: { tests: Test[] }) {
  const shown = tests.slice(-MOST);
  return (
    <View style={styles.chart}>
      {shown.map(({ date, score }, i) => {
        const newest = i === shown.length - 1;
        return (
          <View key={`${date}-${i}`} accessible accessibilityLabel={`${day(date)}: ${score} out of 100`} style={styles.column}>
            <Txt kind="strong">{score}</Txt>
            <View style={[styles.bar, { height: Math.max(4, (HEIGHT * score) / 100), backgroundColor: newest ? colors.accent : colors["step-2"] }]} />
            <View style={styles.base} />
            <Txt kind="small" numberOfLines={1}>{day(date)}</Txt>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: "row", alignItems: "flex-end", minHeight: HEIGHT + 52 },
  column: { flex: 1, maxWidth: 90, alignItems: "center" },
  bar: { width: 28, marginTop: 4, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  base: { alignSelf: "stretch", height: 1, backgroundColor: colors.muted, opacity: 0.5, marginBottom: 6 },
});
