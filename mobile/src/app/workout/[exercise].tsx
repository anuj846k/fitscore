import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { CameraCount } from "~/components/workout/camera-count";
import { HandCount } from "~/components/workout/hand-count";
import { Ready } from "~/components/workout/ready";
import { isDaily, type DailyExercise } from "~/lib/daily";
import { nextTestStep } from "~/lib/saved";
import { readSaved, saveDaily, saveTestStep } from "~/lib/store";

/** One exercise: of the daily challenge, or of the FitScore test. */
export default function Workout() {
  const { exercise, target, test } = useLocalSearchParams<{ exercise: string; target?: string; test?: string }>();
  if (!isDaily(exercise)) return <Redirect href="/" />;
  // The test goes from one exercise to the next on this same screen, so each one starts new.
  return <Exercise key={exercise} exercise={exercise} target={test ? null : Math.max(1, Number(target) || 1)} />;
}

function Exercise({ exercise, target }: { exercise: DailyExercise; target: number | null }) {
  const [way, setWay] = useState<"ready" | "camera" | "hand">("ready");

  function finish(value: number) {
    if (target !== null) {
      saveDaily(exercise, value, target);
      return router.replace("/done");
    }
    saveTestStep(exercise, value);
    const { running } = readSaved();
    if (Object.keys(running).length === 0) router.replace("/score");
    else router.replace({ pathname: "/workout/[exercise]", params: { exercise: nextTestStep(running), test: 1 } });
  }

  const count = { exercise, target, onFinish: finish, onClose: () => setWay("ready") };
  if (way === "camera") return <CameraCount {...count} onByHand={() => setWay("hand")} />;
  if (way === "hand") return <HandCount {...count} />;
  return <Ready exercise={exercise} target={target} onCamera={() => setWay("camera")} onByHand={() => setWay("hand")} />;
}
