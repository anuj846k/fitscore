import { AtkinsonHyperlegibleNext_400Regular } from "@expo-google-fonts/atkinson-hyperlegible-next/400Regular";
import { AtkinsonHyperlegibleNext_700Bold } from "@expo-google-fonts/atkinson-hyperlegible-next/700Bold";
import { Caveat_700Bold } from "@expo-google-fonts/caveat/700Bold";
import { Gabarito_800ExtraBold } from "@expo-google-fonts/gabarito/800ExtraBold";
import { Gabarito_900Black } from "@expo-google-fonts/gabarito/900Black";
import { useFonts } from "expo-font";
import { SplashScreen, Stack, type ErrorBoundaryProps } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Trouble } from "~/components/trouble";
import { useSaved } from "~/lib/store";
import { colors } from "~/lib/theme";

void SplashScreen.preventAutoHideAsync();

/** Shown instead of a crash. The saved data is not touched. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  useEffect(() => void SplashScreen.hideAsync(), []);
  return <Trouble title="Something went wrong" text="Your streak and your results are safe on this phone." button="Try again" onPress={() => void retry()} />;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ Gabarito_800ExtraBold, Gabarito_900Black, AtkinsonHyperlegibleNext_400Regular, AtkinsonHyperlegibleNext_700Bold, Caveat_700Bold });
  const known = useSaved().profile !== null;

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);

  // Only the camera turns with the phone. Browsers cannot lock the screen.
  useEffect(() => {
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, []);

  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Protected guard={known}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="workout/[exercise]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="done" options={{ animation: "fade", gestureEnabled: false }} />
          <Stack.Screen name="score" options={{ animation: "fade" }} />
          <Stack.Screen name="share" options={{ presentation: "modal" }} />
          <Stack.Screen name="settings" />
        </Stack.Protected>
        <Stack.Protected guard={!known}>
          <Stack.Screen name="welcome" />
        </Stack.Protected>
        <Stack.Screen name="s/[code]" />
      </Stack>
    </SafeAreaProvider>
  );
}
