import { Redirect, router, useLocalSearchParams } from "expo-router";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PLANS } from "@/lib/score/plans";
import { decodeShare } from "@/lib/share";
import { Stage, useStageSize } from "~/components/figure/stage";
import { openTest } from "~/components/score-card";
import { Button, Txt } from "~/components/ui";
import { SITE } from "~/lib/site";
import { TEST_PLAN } from "~/lib/saved";
import { readSaved, save, useSaved } from "~/lib/store";
import { colors, fonts, GUTTER } from "~/lib/theme";

/** A friend's challenge link, when the phone opens it in the app. */
export default function FriendChallenge() {
  const insets = useSafeAreaInsets();
  const stage = useStageSize();
  const { code } = useLocalSearchParams<{ code: string }>();
  // New people cannot open the tabs before they answer the questions.
  const home = useSaved().profile ? "/" : "/welcome";
  const shared = decodeShare(code);
  if (!shared) return <Redirect href={home} />;
  const { score, rating, type, plan } = shared;
  // The app has the home round only. The website also has the gym round.
  const here = plan === TEST_PLAN.id;

  function accept() {
    if (!here) return void Linking.openURL(`${SITE}/start?round=${plan}`).catch(() => {});
    save({ rival: code });
    const { profile, running } = readSaved();
    router.replace(home);
    // New people answer the questions first. The challenge then waits on the Today page.
    if (profile) openTest(running);
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <Stage move="wave" words="You got a challenge!" style={stage} />
        <Txt kind="title">Can you {score === 100 ? "match" : "beat"} {score}?</Txt>
        <View style={styles.friend}>
          <Txt maxFontSizeMultiplier={1} style={styles.score}>{score}</Txt>
          <View style={styles.words}>
            <Txt kind="heading">{type}</Txt>
            <Txt>{rating} for their age</Txt>
          </View>
        </View>
        <Txt>
          {here
            ? `The same ${PLANS[plan].steps.length} exercises, ${PLANS[plan].minutes.toLowerCase()}. Your score is rated for your own age and sex.`
            : "Your friend did the gym round. That one is on our website."}
        </Txt>
      </ScrollView>
      <Button label={here ? "Take the challenge" : "Open the gym round"} onPress={accept} />
      <Button look="plain" label="Not now" onPress={() => router.replace(home)} style={styles.second} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: GUTTER, width: "100%", maxWidth: 560, alignSelf: "center" },
  page: { flexGrow: 1, gap: 18, paddingBottom: 16 },
  friend: { flexDirection: "row", alignItems: "center", gap: 16, backgroundColor: colors.card, borderRadius: 24, borderWidth: 1, borderColor: colors.line, padding: 18 },
  score: { fontFamily: fonts.black, fontSize: 64, lineHeight: 68, color: colors.accent, fontVariant: ["tabular-nums"] },
  words: { flex: 1 },
  second: { minHeight: 48 },
});
