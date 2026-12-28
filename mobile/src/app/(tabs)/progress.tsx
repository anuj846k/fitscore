import { StyleSheet } from "react-native";
import { RETEST_AFTER_DAYS } from "@/lib/calendar";
import { ExerciseHistory } from "~/components/exercise-history";
import { Stage } from "~/components/figure/stage";
import { openTest } from "~/components/score-card";
import { ScoreChart } from "~/components/score-chart";
import { StreakMap } from "~/components/streak-map";
import { TabScreen } from "~/components/tab-screen";
import { Button, Card, Txt } from "~/components/ui";
import { DAILY } from "~/lib/daily";
import { useSaved } from "~/lib/store";

export default function Progress() {
  const { daily, tests, running } = useSaved();
  if (daily.length === 0 && tests.length === 0) {
    return (
      <TabScreen>
        <Txt kind="title">Progress</Txt>
        <Stage move="wave" words="Nothing here yet!" style={styles.stage} />
        <Txt>Do your first challenge, or take the FitScore test. Your numbers show up here.</Txt>
        <Button label="Take the test" onPress={() => openTest(running)} />
      </TabScreen>
    );
  }

  return (
    <TabScreen>
      <Txt kind="title">Progress</Txt>
      <StreakMap />
      <Card style={styles.card}>
        <Txt kind="heading">FitScore</Txt>
        {tests.length > 0 ? <ScoreChart tests={tests} /> : <Txt>Take the test to see your first score.</Txt>}
        {tests.length === 0 && <Button look="dark" label="Take the test" onPress={() => openTest(running)} />}
        {tests.length === 1 && <Txt kind="small">Take the test again in {RETEST_AFTER_DAYS} days to see how far you moved.</Txt>}
      </Card>
      <Card style={styles.card}>
        <Txt kind="heading">Your exercises</Txt>
        {DAILY.map((exercise) => (
          <ExerciseHistory key={exercise} exercise={exercise} />
        ))}
      </Card>
    </TabScreen>
  );
}

const styles = StyleSheet.create({ stage: { height: 260 }, card: { gap: 16 } });
