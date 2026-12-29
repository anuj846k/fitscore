import * as ScreenOrientation from "expo-screen-orientation";
import { Dimensions } from "react-native";

/** Tablets and open foldables start at this short side. Google wants apps to fill them in every direction. */
const LARGE_SCREEN = 600;

/** Keeps the pages upright on a phone. Browsers and large screens stay free. */
export function holdUpright() {
  const { width, height } = Dimensions.get("screen");
  if (Math.min(width, height) >= LARGE_SCREEN) return;
  void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
}

export const allowTurning = () => void ScreenOrientation.unlockAsync().catch(() => {});
