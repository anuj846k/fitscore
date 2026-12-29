import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { addDays, RETEST_AFTER_DAYS } from "@/lib/calendar";
import { decodeShare } from "@/lib/share";
import { nextTestStep, TEST_PLAN, TEST_STEPS } from "~/lib/saved";
import { useSaved } from "~/lib/store";
import { colors } from "~/lib/theme";
import { useToday } from "~/lib/use-today";
import { Ring } from "./ring";
import { Card, Txt } from "./ui";

/** Opens the next exercise of the FitScore test. */
export function openTest(running: Parameters<typeof nextTestStep>[0]) {
  router.push({ pathname: "/workout/[exercise]", params: { exercise: nextTestStep(running), test: 1 } });
}

/** The FitScore on the Today page, or the way to get one. */
export function ScoreCard() {
  const { tests, running, rival } = useSaved();
  const today = useToday();
  const friend = rival ? decodeShare(rival) : null;
  const last = tests.at(-1);
  const started = Object.keys(running).length;
  const due = last && today >= addDays(last.date, RETEST_AFTER_DAYS);

  let title = "What’s your FitScore?";
  let text = `${TEST_STEPS.length} exercises, ${TEST_PLAN.minutes.toLowerCase()}. One score out of 100.`;
  if (started) {
    title = "Finish your test";
    text = `${started} of ${TEST_STEPS.length} exercises done.`;
  } else if (friend) {
    title = `${friend.score === 100 ? "Match" : "Beat"} ${friend.score}`;
    text = "Your friend is waiting. Take the same test.";
  } else if (last) {
    title = due ? "Time for a new test" : "Your FitScore";
    text = due ? "See how far you moved." : "Tap to see each exercise.";
  }
  const open = () => (last && !started && !due && !friend ? router.push("/score") : openTest(running));

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title} ${text}`} onPress={open} testID="score-card">
      {({ pressed }) => (
        <Card style={[styles.card, pressed && { backgroundColor: colors.raised }]}>
          <Ring size={64} value={started ? started / TEST_STEPS.length : ((friend ?? last)?.score ?? 0) / 100} label={started ? `${started}/${TEST_STEPS.length}` : String((friend ?? last)?.score ?? "?")} />
          <View style={styles.words}>
            <Txt kind="heading">{title}</Txt>
            <Txt kind="small">{text}</Txt>
          </View>
        </Card>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 16, padding: 16 },
  words: { flex: 1, gap: 2 },
});
