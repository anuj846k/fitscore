import type { ReactNode } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GUTTER } from "~/lib/theme";

/** The page of a tab. The last part can scroll free of the floating tab bar. */
export function TabScreen({ children }: { children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: top + 12, paddingBottom: Math.max(bottom, 12) + 92 }]} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, gap: 20, paddingHorizontal: GUTTER, width: "100%", maxWidth: 560, alignSelf: "center" },
});
