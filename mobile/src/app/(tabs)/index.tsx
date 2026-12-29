import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { EXERCISES } from "@/lib/pose/exercises";
import { moveOf } from "~/components/figure/moves";
import { Stage, useStageSize } from "~/components/figure/stage";
import { ScoreCard } from "~/components/score-card";
import { TabScreen } from "~/components/tab-screen";
import { Button, Icon, LogoMark, RoundButton, Txt } from "~/components/ui";
import { StreakPill, WeekStrip } from "~/components/week-strip";
import { challengeFor, isRest, nextExercise, streak } from "~/lib/daily";
import { useSaved } from "~/lib/store";
import { colors } from "~/lib/theme";
import { useToday } from "~/lib/use-today";
import { afterwards, challengeName, REASONS } from "~/lib/words";

/** A new day starts with a new page, so a swap or a rest day of yesterday does not stay. */
export default function Today() {
  const today = useToday();
  return <Day key={today} today={today} />;
}

function Day({ today }: { today: string }) {
  const { profile, daily, restDays, tests } = useSaved();
  const [skip, setSkip] = useState(0);
  // On a rest day, people can still choose to do the challenge.
  const [moveAnyway, setMoveAnyway] = useState(false);
  const stage = useStageSize();
  if (!profile) return null;

  const done = daily.find((d) => d.date === today);
  const days = streak(daily, restDays, today);
  const resting = !done && !moveAnyway && isRest(today, restDays);
  const next = challengeFor(nextExercise(daily, skip), profile, daily, tests.at(-1)?.values);
  const start = () => router.push({ pathname: "/workout/[exercise]", params: { exercise: next.exercise, target: next.target } });

  return (
    <TabScreen>
      <View style={styles.header}>
        <View style={styles.brand}>
          <LogoMark />
          <Txt kind="heading">FitScore</Txt>
        </View>
        <StreakPill days={days} />
        <RoundButton name="settings" label="Settings" onPress={() => router.push("/settings")} />
      </View>

      <WeekStrip />

      {done ? (
        <>
          <Stage key="cheer" move="cheer" words="See you tomorrow!" style={stage} />
          <View style={styles.words}>
            <Txt kind="title">Done for today</Txt>
            <Txt>
              {challengeName(done.exercise, done.value)}. {afterwards(done.exercise, done.value, done.target)} Next up: {EXERCISES[next.exercise].name.toLowerCase()}.
            </Txt>
          </View>
        </>
      ) : resting ? (
        <>
          <Stage key="sleep" move="sleep" words="Zzz… rest day" style={stage} />
          <View style={styles.words}>
            <Txt kind="title">Rest day</Txt>
            <Txt>Muscles grow while you rest.{days > 0 ? " Your streak is safe." : ""}</Txt>
          </View>
          <Button look="dark" label="I want to move anyway" onPress={() => setMoveAnyway(true)} />
        </>
      ) : (
        <View style={styles.challenge}>
          <Stage key={next.exercise} move={moveOf(next.exercise, profile.sex)} words={greeting(days, daily.length)} style={stage} />
          <View style={styles.target}>
            <Txt kind="title" color={colors["on-accent"]} style={styles.big} testID="challenge">
              {challengeName(next.exercise, next.target)}
            </Txt>
            <Txt color={colors["on-accent-muted"]}>{REASONS[next.reason]}</Txt>
          </View>
          <View style={styles.actions}>
            <Button look="ink" label="Start" onPress={start} style={styles.start} />
            <Button
              look="plain"
              color={colors["on-accent"]}
              label="Swap"
              icon={<Icon name="swap" color={colors["on-accent"]} />}
              accessibilityLabel="Swap for another exercise"
              onPress={() => setSkip((n) => n + 1)}
              style={styles.swap}
            />
          </View>
        </View>
      )}

      <ScoreCard />
    </TabScreen>
  );
}

/** What the figure says first. New people learn that they can play with it. */
function greeting(days: number, done: number): string {
  if (done < 3) return "Pull me down!";
  return days === 0 ? "I missed you!" : `Day ${days + 1}. Let’s go!`;
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  brand: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  words: { gap: 6 },
  /** Paper on top, yellow below. */
  challenge: { backgroundColor: colors.accent, borderRadius: 32, padding: 6, paddingBottom: 14 },
  target: { gap: 2, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 14 },
  big: { fontSize: 44, lineHeight: 46 },
  actions: { flexDirection: "row", gap: 8, paddingHorizontal: 8 },
  swap: { paddingHorizontal: 16 },
  start: { flex: 1 },
});
