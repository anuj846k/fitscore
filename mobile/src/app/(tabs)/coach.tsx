import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { coachPath } from "@/lib/app/bridge";
import { withCoach, roundOf } from "@/lib/coach/round";
import { Stage } from "~/components/figure/stage";
import { openTest } from "~/components/score-card";
import { TabScreen } from "~/components/tab-screen";
import { Button, Txt } from "~/components/ui";
import { WebPage } from "~/components/web-page";
import { asResults, TEST_PLAN } from "~/lib/saved";
import { useSaved } from "~/lib/store";

/** The coach talks about the last test and answers spoken questions. It is a page of the website. */
export default function Coach() {
  const { top } = useSafeAreaInsets();
  const { profile, language, coach, tests, running } = useSaved();
  const [offline, setOffline] = useState(false);
  const last = tests.at(-1);

  if (!profile || !last) {
    return (
      <TabScreen>
        <Txt kind="title">Coach</Txt>
        <Stage move="wave" words="Show me what you can do!" style={styles.stage} />
        <Txt>The coach looks at your FitScore, tells you what to practise, and answers your questions out loud. Take the test first.</Txt>
        <Button label="Take the test" onPress={() => openTest(running)} />
      </TabScreen>
    );
  }
  if (offline) {
    return (
      <TabScreen>
        <Txt kind="title">Coach</Txt>
        <Txt>The coach needs the internet. Check your connection, then try again.</Txt>
        <Button label="Try again" onPress={() => setOffline(false)} />
      </TabScreen>
    );
  }
  const round = roundOf(TEST_PLAN.id, language, profile, asResults(last.values));
  return (
    <View style={[styles.page, { paddingTop: top + 8 }]}>
      <WebPage path={coachPath(withCoach(round, coach === "ustad" ? "ustad" : "calm"))} title="Your coach" onError={() => setOffline(true)} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { height: 260 },
  // Room for the tab bar, which floats over the page.
  page: { flex: 1, paddingBottom: 92 },
});
