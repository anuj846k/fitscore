import { useEffect, useState, type ReactNode } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { colors, fonts } from "~/lib/theme";
import { Txt } from "./ui";

type Props = {
  shown: string;
  /** 0 to 1: how much of the target is done. */
  fill: number;
  top: string;
  bottom: string;
};

/** The largest size that fits a phone, for 1 to 5 characters. */
const SIZES = [190, 190, 170, 138, 112];

/** A very large count. Yellow rises behind it like water until the target is reached. */
export function FillCount({ shown, fill, top, bottom }: Props) {
  const [height, setHeight] = useState(0);
  const [level] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(level, { toValue: Math.min(1, fill) * height, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [fill, height, level]);

  const size = SIZES[Math.min(shown.length, SIZES.length) - 1];
  const face = (color: string): ReactNode => (
    <View style={[styles.face, { height }]}>
      <Txt kind="heading" style={{ color }}>{top}</Txt>
      <Txt maxFontSizeMultiplier={1} numberOfLines={1} style={[styles.count, { color, fontSize: size }]}>{shown}</Txt>
      <Txt kind="strong" style={[styles.bottom, { color }]}>{bottom}</Txt>
    </View>
  );

  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      <View testID="count" accessible accessibilityLiveRegion="polite" accessibilityLabel={`${shown}. ${bottom}`}>{face(colors.accent)}</View>
      {/* The same words in black, only where the yellow is. */}
      <Animated.View style={[styles.water, { height: level }]} aria-hidden importantForAccessibility="no-hide-descendants">
        <View style={styles.inWater}>{face(colors["on-accent"])}</View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: "center", justifyContent: "center", paddingHorizontal: 12, gap: 4 },
  count: { fontFamily: fonts.black, lineHeight: 196, fontVariant: ["tabular-nums"], textAlign: "center" },
  bottom: { textAlign: "center", minHeight: 48 },
  water: { position: "absolute", left: 0, right: 0, bottom: 0, overflow: "hidden", backgroundColor: colors.accent },
  inWater: { position: "absolute", left: 0, right: 0, bottom: 0 },
});
