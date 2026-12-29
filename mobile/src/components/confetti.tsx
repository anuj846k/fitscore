import { useEffect, useMemo, useState } from "react";
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from "react-native";
import { colors } from "~/lib/theme";

const PIECES = 22;
const COLORS = [colors["on-accent"], colors.paper, colors["step-2"]];

/** Paper pieces that fall once. */
export function Confetti() {
  const { width, height } = useWindowDimensions();
  const [time] = useState(() => new Animated.Value(0));
  // The places look random, but they are the same each time, so a new render does not move them.
  const pieces = useMemo(
    () => Array.from({ length: PIECES }, (_, i) => ({ x: ((i * 0.618) % 1) * width, delay: (((i * 7) % PIECES) / PIECES) * 0.35, turn: i % 2 ? 540 : -400, size: 8 + (i % 3) * 4, color: COLORS[i % COLORS.length] })),
    [width],
  );
  useEffect(() => {
    Animated.timing(time, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: true }).start();
  }, [time]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden importantForAccessibility="no-hide-descendants">
      {pieces.map(({ x, delay, turn, size, color }, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: -24,
            width: size,
            height: size * 0.6,
            borderRadius: 2,
            backgroundColor: color,
            transform: [
              { translateY: time.interpolate({ inputRange: [delay, delay + 0.65], outputRange: [0, height + 48], extrapolate: "clamp" }) },
              { rotate: time.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${turn}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}
