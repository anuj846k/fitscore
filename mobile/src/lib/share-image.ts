import * as Sharing from "expo-sharing";
import type { ComponentRef, RefObject } from "react";
import type { View } from "react-native";
import { captureRef } from "react-native-view-shot";

/** The upright size that Instagram and WhatsApp show in full. */
const SIZE = { width: 1080, height: 1350 };

/** Makes a picture of the card and opens the share menu of the phone. */
export async function shareImage(card: RefObject<ComponentRef<typeof View> | null>, title: string) {
  const file = await captureRef(card, { ...SIZE, format: "png", result: "tmpfile" });
  await Sharing.shareAsync(file.startsWith("file://") ? file : `file://${file}`, { mimeType: "image/png", UTI: "public.png", dialogTitle: title });
}
