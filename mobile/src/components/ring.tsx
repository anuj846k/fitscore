import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { colors, fonts } from "~/lib/theme";
import { Txt } from "./ui";

/** A ring that is filled from 0 to 1, with a short label in it. */
export function Ring({ size, value, label }: { size: number; value: number; label: string }) {
  const width = size / 9;
  const r = (size - width) / 2;
  const length = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.line} strokeWidth={width} fill="none" />
        {value > 0 && (
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.accent} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={`${length * Math.min(1, value)} ${length}`} rotation={-90} origin={`${size / 2}, ${size / 2}`} />
        )}
      </Svg>
      <View style={styles.middle}>
        <Txt maxFontSizeMultiplier={1} style={{ fontFamily: fonts.black, fontSize: size * 0.34, lineHeight: size * 0.42, color: colors.text }}>{label}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ middle: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" } });
