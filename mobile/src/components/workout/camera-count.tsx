import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import * as ScreenOrientation from "expo-screen-orientation";
import { useCallback, useEffect, useState } from "react";
import { BackHandler, Linking, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { cameraPath, readMessage } from "@/lib/app/bridge";
import { Trouble } from "~/components/trouble";
import { Button } from "~/components/ui";
import { WebPage } from "~/components/web-page";
import type { PageProblem } from "~/components/web-page-props";
import type { DailyExercise } from "~/lib/daily";
import { useSaved } from "~/lib/store";
import { colors } from "~/lib/theme";

type Props = { exercise: DailyExercise; target: number | null; onFinish: (value: number) => void; onClose: () => void; onByHand: () => void };

const PROBLEMS: Record<PageProblem, { title: string; text: string }> = {
  offline: { title: "No internet", text: "The camera needs the internet to start. Your video stays on this phone. Only the counting tool is loaded." },
  unavailable: { title: "The camera is not ready", text: "The problem is on our side, not yours. Try again later, or count without the camera now." },
  crashed: { title: "The camera stopped", text: "Your phone closed it to save memory. Close some other apps, then try again." },
};

/** The camera page of the website counts, and tells the app the result. */
export function CameraCount({ exercise, target, onFinish, onClose, onByHand }: Props) {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const { language, coach } = useSaved();
  const [problem, setProblem] = useState<PageProblem | null>(null);

  // For push-ups and planks, the body fits better when the phone lies on its side.
  useEffect(() => {
    void ScreenOrientation.unlockAsync().catch(() => {});
    return () => void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, []);

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [onClose]);

  const onMessage = useCallback(
    (raw: unknown) => {
      const message = readMessage(raw);
      if (message?.type === "result" && message.exercise === exercise) onFinish(message.value);
      else if (message?.type === "target") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      else if (message?.type === "settings") void Linking.openSettings().catch(() => {});
      else if (message?.type === "byHand") onByHand();
      else if (message?.type === "close") onClose();
    },
    [exercise, onFinish, onByHand, onClose],
  );

  return (
    <SafeAreaView style={styles.screen}>
      {problem ? (
        <Trouble {...PROBLEMS[problem]} button="Try again" onPress={() => setProblem(null)}>
          <Button look="dark" label="Count without the camera" onPress={onByHand} />
          <Button look="plain" label="Go back" onPress={onClose} />
        </Trouble>
      ) : (
        <WebPage path={cameraPath(exercise, { target, language, coach })} title="Exercise camera" onMessage={onMessage} onProblem={setProblem} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.bg } });
