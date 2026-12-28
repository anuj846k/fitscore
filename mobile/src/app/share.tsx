import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { ScrollView, Share, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DailyShareCard, ScoreShareCard } from "~/components/share-card";
import { Button, RoundButton, Txt } from "~/components/ui";
import { streak } from "~/lib/daily";
import { shareImage } from "~/lib/share-image";
import { dailyMessage, sharedOf, testMessage } from "~/lib/sharing";
import { useSaved } from "~/lib/store";
import { colors, GUTTER } from "~/lib/theme";
import { challengeName } from "~/lib/words";

/** Shows the picture before people share it. `kind` is "daily", or the last FitScore test. */
export default function ShareScreen() {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const { profile, daily, restDays, tests } = useSaved();
  const card = useRef<ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const result = daily.at(-1);
  const test = tests.at(-1);
  const isDaily = kind === "daily";
  if (!profile || (isDaily ? !result : !test)) return <Redirect href="/" />;

  // The card fits next to the title and the buttons, also on a small phone.
  const width = Math.min(360, window.width - 2 * GUTTER, (window.height - insets.top - insets.bottom - 300) / 1.25);
  const days = result ? streak(daily, restDays, result.date) : 0;
  const message = isDaily ? dailyMessage(challengeName(result!.exercise, result!.value), days) : testMessage(sharedOf(test!, profile));

  async function sendPicture() {
    setBusy(true);
    setProblem("");
    try {
      await shareImage(card, "Share my card");
    } catch {
      setProblem("The picture did not work. Send the link instead.");
    } finally {
      setBusy(false);
    }
  }

  async function sendLink() {
    setProblem("");
    try {
      await Share.share({ message });
    } catch {
      setProblem("The share menu did not open. Please try again.");
    }
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <RoundButton name="close" label="Close" onPress={() => router.back()} />
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <Txt kind="title">{isDaily ? "Show it off" : "Challenge a friend"}</Txt>
        <View style={styles.card}>
          {isDaily ? <DailyShareCard ref={card} result={result!} days={days} sex={profile.sex} width={width} /> : <ScoreShareCard ref={card} test={test!} profile={profile} width={width} />}
        </View>
        <Txt kind="small" style={styles.note}>
          {isDaily ? "The picture has no personal data." : "The link opens your score and the same test. Your age is not in it."}
        </Txt>
        <Txt kind="small" color={colors.poor} accessibilityRole="alert" style={styles.note}>{problem}</Txt>
      </ScrollView>
      <Button label={busy ? "Making the picture…" : "Share the picture"} disabled={busy} onPress={sendPicture} />
      <Button look="plain" label={isDaily ? "Send a message" : "Send the challenge link"} onPress={sendLink} style={styles.second} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: GUTTER, width: "100%", maxWidth: 560, alignSelf: "center" },
  page: { gap: 14, paddingVertical: 14 },
  card: { alignSelf: "center", borderRadius: 24, overflow: "hidden", borderWidth: 1, borderColor: colors.line },
  note: { textAlign: "center" },
  second: { minHeight: 48 },
});
