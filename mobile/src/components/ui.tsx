import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, GUTTER } from "~/lib/theme";

const TEXT = StyleSheet.create({
  title: { fontFamily: fonts.black, fontSize: 38, lineHeight: 40, letterSpacing: -0.8, color: colors.text },
  heading: { fontFamily: fonts.title, fontSize: 22, lineHeight: 26, color: colors.text },
  strong: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  hand: { fontFamily: fonts.hand, fontSize: 28, lineHeight: 32, color: colors.ink },
});

export function Txt({ kind = "body", color, style, ...rest }: TextProps & { kind?: keyof typeof TEXT; color?: string; style?: StyleProp<TextStyle> }) {
  const header = kind === "title" || kind === "heading";
  return <Text accessibilityRole={header ? "header" : undefined} maxFontSizeMultiplier={1.4} {...rest} style={[TEXT[kind], color ? { color } : null, style]} />;
}

type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  label: string;
  look?: "yellow" | "dark" | "ink" | "plain";
  icon?: ReactNode;
  /** For a plain button on a yellow screen. */
  color?: string;
  style?: StyleProp<ViewStyle>;
};

const LOOKS = {
  yellow: { back: colors.accent, text: colors["on-accent"] },
  dark: { back: colors.raised, text: colors.text },
  /** For yellow screens. */
  ink: { back: colors["on-accent"], text: colors.accent },
  plain: { back: "transparent", text: colors.text },
};

export function Button({ label, look = "yellow", icon, color, disabled, style, ...rest }: ButtonProps) {
  const { back, text } = LOOKS[look];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      {...rest}
      style={({ pressed }) => [styles.button, { backgroundColor: back, opacity: disabled ? 0.35 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }, style]}
    >
      {icon}
      <Text maxFontSizeMultiplier={1.3} style={[styles.buttonText, { color: color ?? text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const ICONS = {
  back: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M18 6L6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z",
  tap: "M9 11V5.5a1.5 1.5 0 0 1 3 0V11l5 1.2a2.5 2.5 0 0 1 1.9 2.9L18 20H9.500L5.500 14.500a1.500 1.500 0 0 1 2.300-1.900z",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800v4.400M9 14.800v4.400",
  swap: "M4 9h13l-3.500-3.500M20 15H7l3.500 3.500",
  minus: "M6 12h12",
  plus: "M6 12h12M12 6v12",
  today: "M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400l1.400-1.400M17 7l1.400-1.400M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  progress: "M5 20v-6M12 20V9M19 20V4",
  coach: "M4 5h16v11h-8l-4.500 4v-4H4z",
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = colors.text }: { name: IconName; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <Path d={ICONS[name]} />
    </Svg>
  );
}

/** A round button with only an icon. `label` is what a screen reader says. */
export function RoundButton({ name, label, onPress, dark = true, disabled }: { name: IconName; label: string; onPress: () => void; dark?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.round, { backgroundColor: dark ? colors.raised : "transparent", opacity: disabled ? 0.35 : pressed ? 0.7 : 1 }]}
    >
      <Icon name={name} color={dark ? colors.text : colors["on-accent"]} />
    </Pressable>
  );
}

/** Yellow tile with the speed-gauge mark of the website. */
export function LogoMark({ size = 32, onYellow = false }: { size?: number; onYellow?: boolean }) {
  const [tile, mark] = onYellow ? [colors["on-accent"], colors.accent] : [colors.accent, colors["on-accent"]];
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Path d="M8 0h16a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z" fill={tile} />
      <Path d="M8 21a8 8 0 0 1 16 0M16 21l4.500-5" stroke={mark} strokeWidth={3} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  button: { minHeight: 56, borderRadius: 28, paddingHorizontal: 24, paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  buttonText: { fontFamily: fonts.bold, fontSize: 17, textAlign: "center" },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 24, padding: GUTTER },
});
