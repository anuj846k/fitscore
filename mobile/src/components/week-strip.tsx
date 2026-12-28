import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { localToday } from "@/lib/calendar";
import { weekOf, type DayState } from "~/lib/daily";
import { useSaved } from "~/lib/store";
import { colors } from "~/lib/theme";
import { Icon, Txt } from "./ui";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
const NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SAYS: Record<DayState, string> = { done: "done", rest: "rest day", today: "today", missed: "missed", open: "open" };

/** This week: a check for each done day, a "z" for each rest day and a ring for today. The days of a streak are one band. */
export function WeekStrip({ onYellow = false }: { onYellow?: boolean }) {
  const { daily, restDays } = useSaved();
  const today = localToday();
  const strong = onYellow ? colors["on-accent"] : colors.accent;
  const quiet = onYellow ? colors["on-accent-muted"] : colors.muted;
  const week = weekOf(today, daily, restDays);
  return (
    <View style={styles.week}>
      {/* Behind all the days, so it covers no check. */}
      <View style={styles.bands}>
        {week.map(({ date, kept }, i) => (
          <View key={date} style={styles.day}>
            {kept && i > 0 && week[i - 1].kept && <View style={[styles.band, { backgroundColor: strong }]} />}
          </View>
        ))}
      </View>
      {week.map(({ date, state, kept }, i) => {
        const isToday = date === today;
        return (
          <View key={date} accessible accessibilityLabel={`${NAMES[i]}, ${SAYS[state]}`} style={styles.day}>
            <Txt kind="small" style={{ color: isToday ? (onYellow ? strong : colors.text) : quiet, fontFamily: isToday ? "AtkinsonHyperlegibleNext_700Bold" : undefined }}>
              {LETTERS[i]}
            </Txt>
            <View
              style={[
                styles.dot,
                { borderColor: onYellow ? "#0000004d" : colors.line },
                state === "done" && { backgroundColor: strong, borderColor: strong },
                state === "today" && { borderColor: strong, borderWidth: 3 },
                state === "rest" && (kept ? { backgroundColor: strong, borderColor: strong } : { borderStyle: "dashed", borderColor: quiet }),
              ]}
            >
              {state === "done" && <Icon name="check" size={18} color={onYellow ? colors.accent : colors["on-accent"]} />}
              {state === "rest" && <Txt kind="hand" style={[styles.z, { color: kept ? (onYellow ? colors.accent : colors["on-accent"]) : quiet }]}>z</Txt>}
              {state === "missed" && <View style={[styles.missed, { backgroundColor: quiet }]} />}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** The number of days in a row, with a flame. */
export function StreakPill({ days }: { days: number }) {
  return (
    <View accessible accessibilityLabel={`${days} ${days === 1 ? "day" : "days"} in a row`} style={styles.pill} testID="streak">
      <Flame lit={days > 0} />
      <Txt kind="strong" style={styles.count}>{days}</Txt>
    </View>
  );
}

function Flame({ lit }: { lit: boolean }) {
  return (
    <Svg width={18} height={20} viewBox="0 0 18 20">
      <Path
        d="M9.500 1c.6 3.400 5.900 5.600 5.900 11A6.400 6.400 0 0 1 9 18.800 6.400 6.400 0 0 1 2.600 12.300C2.600 9.500 4.300 8 5 6c1.300.8 1.900 1.900 2 3 1.700-1.700 2.900-4.400 2.500-8z"
        fill={lit ? colors.accent : "none"}
        stroke={lit ? colors.accent : colors.muted}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: "row", justifyContent: "space-between" },
  day: { flex: 1, alignItems: "center", gap: 6 },
  bands: { position: "absolute", left: 0, right: 0, bottom: 0, height: 36, flexDirection: "row" },
  /** From the middle of the day before to the middle of this day. */
  band: { position: "absolute", top: 0, bottom: 0, left: "-50%", width: "100%" },
  dot: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  z: { fontSize: 20, lineHeight: 22 },
  missed: { width: 6, height: 6, borderRadius: 3, opacity: 0.6 },
  pill: { flexDirection: "row", alignItems: "center", gap: 6, height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: colors.raised },
  count: { fontVariant: ["tabular-nums"] },
});
