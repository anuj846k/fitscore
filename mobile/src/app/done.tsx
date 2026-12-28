import { Redirect, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Share, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Confetti } from "~/components/confetti";
import { Stage } from "~/components/figure/stage";
import { Button, Txt } from "~/components/ui";
import { WeekStrip } from "~/components/week-strip";
import { isMilestone, nextMilestone, streak } from "~/lib/daily";
import { SITE } from "~/lib/site";
import { useSaved } from "~/lib/store";
import { colors, GUTTER } from "~/lib/theme";
import { afterwards, challengeName } from "~/lib/words";

const ink = colors["on-accent"];

/** After the daily challenge. */
export default function Done() {
  const insets = useSafeAreaInsets();
  const { daily, restDays } = useSaved();
  const last = daily.at(-1);
  if (!last) return <Redirect href="/" />;
  const { exercise, value, target, date } = last;
  const days = streak(daily, restDays, date);
  const goal = nextMilestone(days);
  const left = goal ? goal - days : 0;
  const name = challengeName(exercise, value);
  const tell = () => void Share.share({ message: `I did a ${days}-day streak on FitScore. Today: ${name}. Your turn: ${SITE}` }).catch(() => {});

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 24, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <StatusBar style="dark" />
      <Stage move="cheer" bare words={value >= target ? "We did it!" : "Good try!"} style={styles.stage} />
      <View style={styles.words}>
        <Txt kind="title" color={ink} style={styles.big} testID="done-title">{name}!</Txt>
        <Txt color={colors["on-accent-muted"]} style={styles.center}>{afterwards(exercise, value, target)}</Txt>
      </View>
      <View style={styles.week}>
        <Txt kind="heading" color={ink} style={styles.center}>{days === 1 ? "Day 1 of your streak" : `${days} days in a row`}</Txt>
        <WeekStrip onYellow />
        {goal && (
          <Txt kind="strong" color={ink} style={styles.center}>
            {isMilestone(days) ? "Milestone! " : ""}
            {left} more {left === 1 ? "day" : "days"} to a {goal}-day streak
          </Txt>
        )}
      </View>
      <View style={styles.buttons}>
        <Button look="ink" label="Done" onPress={() => router.dismissTo("/")} />
        <Button look="plain" color={ink} label="Tell a friend" onPress={tell} style={styles.tell} />
      </View>
      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.accent, paddingHorizontal: GUTTER, gap: 20 },
  stage: { flex: 1, maxHeight: 340 },
  words: { gap: 8 },
  big: { fontSize: 48, lineHeight: 50, textAlign: "center" },
  center: { textAlign: "center" },
  week: { gap: 14 },
  buttons: { gap: 4, marginTop: "auto" },
  tell: { minHeight: 48 },
});
