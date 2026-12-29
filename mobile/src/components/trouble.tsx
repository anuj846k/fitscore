import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { colors } from "~/lib/theme";
import { Button, Txt } from "./ui";

type Props = { title: string; text: string; button: string; onPress: () => void; children?: ReactNode };

/** When something does not work: what happened, and what people can do now. `children` are more buttons. */
export function Trouble({ title, text, button, onPress, children }: Props) {
  return (
    <View accessibilityRole="alert" style={styles.page}>
      <Txt kind="heading">{title}</Txt>
      <Txt>{text}</Txt>
      <Button label={button} onPress={onPress} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: "center", gap: 14, padding: 24, backgroundColor: colors.bg, width: "100%", maxWidth: 560, alignSelf: "center" },
});
