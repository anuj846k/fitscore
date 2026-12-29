import { Tabs } from "expo-router/js-tabs";
import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, Txt, type IconName } from "~/components/ui";
import { colors, GUTTER } from "~/lib/theme";

const icon = (name: IconName) => {
  const TabIcon = ({ focused }: { focused: boolean }) => <Icon name={name} color={focused ? colors.accent : colors.muted} />;
  return TabIcon;
};

const label = (text: string) => {
  const TabLabel = ({ focused }: { focused: boolean }) => (
    <Txt kind="small" maxFontSizeMultiplier={1} color={focused ? colors.accent : colors.muted} style={styles.label}>
      {text}
    </Txt>
  );
  return TabLabel;
};

const TAB_BAR = 68;

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelPosition: "below-icon",
        // A pill that floats over the page.
        tabBarStyle: {
          position: "absolute",
          left: 0,
          right: 0,
          bottom: Math.max(bottom, 12),
          marginHorizontal: GUTTER,
          height: TAB_BAR,
          paddingTop: 8,
          paddingBottom: 8,
          borderRadius: TAB_BAR / 2,
          borderWidth: 1,
          borderTopWidth: 1,
          borderColor: colors.line,
          backgroundColor: colors.raised,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Today", tabBarLabel: label("Today"), tabBarIcon: icon("today") }} />
      <Tabs.Screen name="progress" options={{ title: "Progress", tabBarLabel: label("Progress"), tabBarIcon: icon("progress") }} />
      <Tabs.Screen name="coach" options={{ title: "Coach", tabBarLabel: label("Coach"), tabBarIcon: icon("coach") }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({ label: { fontSize: 12, lineHeight: 18 } });
