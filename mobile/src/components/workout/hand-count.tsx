import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { useEffect, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EXERCISES } from "@/lib/pose/exercises";
import { HIGH_KNEES_MS } from "@/lib/pose/exercises/high-knees";
import { SQUAT_MS } from "@/lib/pose/exercises/squats";
import { timeLeft } from "@/lib/pose/exercises/types";
import { FillCount } from "~/components/fill-count";
import { Button, RoundButton } from "~/components/ui";
import type { DailyExercise } from "~/lib/daily";
import { colors, GUTTER } from "~/lib/theme";
import { amount, isHold } from "~/lib/words";

/** The time limits of the test, the same as the camera uses. */
const LIMIT_MS: Partial<Record<DailyExercise, number>> = { squats: SQUAT_MS, highknees: HIGH_KNEES_MS };
/** Time to get into the plank after the tap. */
const GET_READY_MS = 5000;

const buzz = () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
const cheer = () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

/** The time since `from`, while it runs. */
function useClock(from: number | null, running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (from === null || !running) return;
    const timer = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(timer);
  }, [from, running]);
  return from === null ? 0 : Math.max(now, from) - from;
}

type Props = { exercise: DailyExercise; target: number | null; onFinish: (value: number) => void; onClose: () => void };

export function HandCount(props: Props) {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  return isHold(props.exercise) ? <Hold {...props} /> : <Reps {...props} />;
}

/** The whole screen is one button: each tap is a rep. */
function Reps({ exercise, target, onFinish, onClose }: Props) {
  const [reps, setReps] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const limit = target === null ? LIMIT_MS[exercise] : undefined;
  const elapsed = useClock(startedAt, limit !== undefined);
  const over = limit !== undefined && elapsed >= limit;

  function tap() {
    if (over) return;
    setStartedAt((at) => at ?? Date.now());
    setReps((n) => n + 1);
    if (reps + 1 === target) cheer();
    else buzz();
  }

  const how = exercise === "pushups" ? "Put the phone under your face. Touch it with your nose at each push-up." : "Tap anywhere for each rep.";
  const bottom = over
    ? "Time is up. Well done!"
    : reps === 0
      ? how
      : target !== null && reps >= target
        ? "Target done. Keep going!"
        : [target !== null && `of ${target}`, limit && timeLeft(0, limit, elapsed)].filter(Boolean).join(", ") || "As many as you can";

  return (
    <Layout
      onTap={tap}
      tapLabel="Count one rep"
      face={<FillCount shown={String(reps)} fill={target === null ? 0 : reps / target} top={EXERCISES[exercise].name} bottom={bottom} />}
      onClose={onClose}
      undo={reps > 0 ? () => setReps(reps - 1) : undefined}
      onFinish={reps > 0 ? () => onFinish(reps) : undefined}
    />
  );
}

/** One tap starts the clock and one tap stops it. */
function Hold({ exercise, target, onFinish, onClose }: Props) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const elapsed = useClock(startedAt, held === null) - (startedAt === null ? 0 : GET_READY_MS);
  const waiting = startedAt !== null && elapsed < 0;
  const seconds = held ?? Math.max(0, Math.floor(elapsed / 1000));
  const reached = target !== null && seconds >= target;
  useEffect(() => {
    if (reached) cheer();
  }, [reached]);

  function tap() {
    if (startedAt === null || held !== null) {
      setHeld(null);
      setStartedAt(Date.now());
      buzz();
    } else if (!waiting && seconds > 0) {
      setHeld(seconds);
      buzz();
    }
  }

  const bottom =
    startedAt === null
      ? `Tap to start. You get ${GET_READY_MS / 1000} seconds to get ready.`
      : waiting
        ? "Get ready…"
        : held !== null
          ? "Tap to try again."
          : reached
            ? "Target done. Hold on!"
            : `${target === null ? "" : `of ${amount(exercise, target)}. `}Tap when you drop.`;

  return (
    <Layout
      onTap={tap}
      tapLabel={startedAt === null || held !== null ? "Start the clock" : "Stop the clock"}
      face={<FillCount shown={waiting ? String(Math.ceil(-elapsed / 1000)) : amount(exercise, seconds)} fill={target === null || waiting ? 0 : seconds / target} top={EXERCISES[exercise].name} bottom={bottom} />}
      onClose={onClose}
      onFinish={held !== null ? () => onFinish(held) : undefined}
    />
  );
}

type LayoutProps = { onTap: () => void; tapLabel: string; face: ReactNode; onClose: () => void; undo?: () => void; onFinish?: () => void };

function Layout({ onTap, tapLabel, face, onClose, undo, onFinish }: LayoutProps) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <Pressable accessibilityRole="button" accessibilityLabel={tapLabel} testID="tap" onPress={onTap} style={StyleSheet.absoluteFill}>
        {face}
      </Pressable>
      <View pointerEvents="box-none" style={[styles.top, { top: top + 8 }]}>
        <RoundButton name="close" label="Stop counting" onPress={onClose} />
        {undo && <RoundButton name="minus" label="One rep less" onPress={undo} />}
      </View>
      {onFinish && <Button look="ink" label="Finish" onPress={onFinish} style={[styles.finish, { bottom: Math.max(bottom, 16) }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  top: { position: "absolute", left: GUTTER, right: GUTTER, flexDirection: "row", justifyContent: "space-between" },
  finish: { position: "absolute", left: GUTTER, right: GUTTER, borderWidth: 2, borderColor: colors.accent },
});
