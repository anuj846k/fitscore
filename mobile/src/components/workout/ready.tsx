import { router } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EXERCISES } from "@/lib/pose/exercises";
import { STOP_RULE } from "@/lib/safety";
import { moveOf } from "~/components/figure/moves";
import { Stage } from "~/components/figure/stage";
import { Button, Icon, RoundButton, Txt } from "~/components/ui";
import type { DailyExercise } from "~/lib/daily";
import { TEST_STEPS } from "~/lib/saved";
import { useSaved } from "~/lib/store";
import { colors, GUTTER } from "~/lib/theme";
import { challengeName } from "~/lib/words";

type Props = { exercise: DailyExercise; target: number | null; onCamera: () => void; onByHand: () => void };

/** Before an exercise: how it looks, where the phone goes, and how to count. */
export function Ready({ exercise, target, onCamera, onByHand }: Props) {
  const insets = useSafeAreaInsets();
  const { profile } = useSaved();
  const { name, summary, setup, cues } = EXERCISES[exercise];
  const step = TEST_STEPS.indexOf(exercise);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.top}>
        <RoundButton name="close" label="Close" onPress={() => router.dismissTo("/")} />
        {target === null && (
          <View accessible accessibilityRole="image" accessibilityLabel={`Exercise ${step + 1} of ${TEST_STEPS.length}`} style={styles.steps}>
            {TEST_STEPS.map((s, i) => (
              <View key={s} style={[styles.step, i <= step && { backgroundColor: colors.accent }]} />
            ))}
          </View>
        )}
      </View>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <Stage move={moveOf(exercise, profile?.sex ?? "man")} words="Like this!" style={styles.stage} />
        <View style={styles.words}>
          <Txt kind="title">{target === null ? name : challengeName(exercise, target)}</Txt>
          {target === null && <Txt>{summary}</Txt>}
        </View>
        <View style={styles.setup}>
          <Icon name="camera" color={colors.accent} />
          <Txt style={styles.setupText} color={colors.text}>{setup}</Txt>
        </View>
        <View style={styles.cues}>
          {cues.slice(0, 3).map((cue) => (
            <View key={cue} style={styles.cue}>
              <Icon name="check" size={18} color={colors.accent} />
              <Txt style={styles.setupText}>{cue}</Txt>
            </View>
          ))}
        </View>
        <Txt kind="small">{STOP_RULE}</Txt>
      </ScrollView>
      <View style={styles.buttons}>
        <Txt kind="small" style={styles.why}>The camera counts your reps. The video stays on this phone.</Txt>
        <Button label="Use the camera" onPress={onCamera} />
        <Button look="plain" label="Count without the camera" onPress={onByHand} style={styles.second} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: GUTTER, width: "100%", maxWidth: 560, alignSelf: "center" },
  top: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 44 },
  steps: { flex: 1, flexDirection: "row", gap: 4 },
  step: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.raised },
  page: { gap: 18, paddingVertical: 16 },
  stage: { height: 220 },
  words: { gap: 6 },
  setup: { flexDirection: "row", gap: 12, backgroundColor: colors.card, borderRadius: 20, padding: 16 },
  setupText: { flex: 1 },
  cues: { gap: 8, paddingHorizontal: 4 },
  cue: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  buttons: { gap: 4, paddingTop: 12 },
  why: { textAlign: "center", marginBottom: 6 },
  second: { minHeight: 48 },
});
