import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import * as ScreenOrientation from "expo-screen-orientation";
import { useCallback, useEffect, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { cameraPath, readMessage } from "@/lib/app/bridge";
import { Button, Txt } from "~/components/ui";
import { WebPage } from "~/components/web-page";
import type { DailyExercise } from "~/lib/daily";
import { useSaved } from "~/lib/store";
import { colors } from "~/lib/theme";

type Props = { exercise: DailyExercise; target: number | null; onFinish: (value: number) => void; onClose: () => void; onByHand: () => void };

/** The camera page of the website counts, and tells the app the result. */
export function CameraCount({ exercise, target, onFinish, onClose, onByHand }: Props) {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const { language, coach } = useSaved();
  const [offline, setOffline] = useState(false);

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
      else if (message?.type === "byHand") onByHand();
      else if (message?.type === "close") onClose();
    },
    [exercise, onFinish, onByHand, onClose],
  );

  return (
    <SafeAreaView style={styles.screen}>
      {offline ? (
        <View style={styles.offline}>
          <Txt kind="heading">The camera needs the internet to start</Txt>
          <Txt>Your video stays on this phone. Only the counting tool is loaded.</Txt>
          <Button label="Try again" onPress={() => setOffline(false)} />
          <Button look="dark" label="Count without the camera" onPress={onByHand} />
          <Button look="plain" label="Go back" onPress={onClose} />
        </View>
      ) : (
        <WebPage path={cameraPath(exercise, { target, language, coach })} title="Exercise camera" onMessage={onMessage} onError={() => setOffline(true)} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  offline: { flex: 1, justifyContent: "center", gap: 14, padding: 24 },
});
