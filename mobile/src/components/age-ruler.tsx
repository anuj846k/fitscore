import * as Haptics from "expo-haptics";
import { useRef, useState, type ComponentRef } from "react";
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { MAX_AGE, MIN_AGE } from "@/lib/score/levels";
import { colors, fonts, GUTTER } from "~/lib/theme";
import { RoundButton, Txt } from "./ui";

/** The space between two years. */
const GAP = 14;
const AGES = Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i);

/** People slide a ruler to their age. The two buttons change it one year at a time. */
export function AgeRuler({ value, onChange }: { value: number; onChange: (age: number) => void }) {
  const [width, setWidth] = useState(0);
  const ruler = useRef<ComponentRef<typeof ScrollView>>(null);
  const slideTo = (age: number, animated: boolean) => ruler.current?.scrollTo({ x: (age - MIN_AGE) * GAP, animated });

  function onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    // The last event can come when the ruler is already gone. Its place is then 0, which is not an age.
    if (nativeEvent.layoutMeasurement.width === 0) return;
    const age = Math.min(MAX_AGE, Math.max(MIN_AGE, MIN_AGE + Math.round(nativeEvent.contentOffset.x / GAP)));
    if (age === value) return;
    onChange(age);
    void Haptics.selectionAsync().catch(() => {});
  }

  function step(by: number) {
    onChange(value + by);
    slideTo(value + by, false);
  }

  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <RoundButton name="minus" label="One year younger" disabled={value <= MIN_AGE} onPress={() => step(-1)} />
        <Txt maxFontSizeMultiplier={1} style={styles.age} accessibilityLabel={`${value} years old`} accessibilityLiveRegion="polite" testID="age">{value}</Txt>
        <RoundButton name="plus" label="One year older" disabled={value >= MAX_AGE} onPress={() => step(1)} />
      </View>
      <View style={styles.ruler} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} aria-hidden importantForAccessibility="no-hide-descendants">
        {width > 0 && (
          <ScrollView
            ref={ruler}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={GAP}
            decelerationRate="fast"
            scrollEventThrottle={16}
            onScroll={onScroll}
            onLayout={() => slideTo(value, false)}
            contentContainerStyle={{ paddingHorizontal: width / 2 - GAP / 2 }}
          >
            {AGES.map((age) => (
              <View key={age} style={styles.year}>
                <View style={[styles.mark, age % 5 === 0 && styles.five]} />
                {age % 10 === 0 && <Txt kind="small" style={styles.number}>{age}</Txt>}
              </View>
            ))}
          </ScrollView>
        )}
        <View pointerEvents="none" style={styles.needle} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 20 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 20 },
  age: { fontFamily: fonts.black, fontSize: 112, lineHeight: 116, letterSpacing: -3, color: colors.accent, minWidth: 150, textAlign: "center", fontVariant: ["tabular-nums"] },
  // From one side of the screen to the other.
  ruler: { marginHorizontal: -GUTTER },
  year: { width: GAP, height: 84, alignItems: "center" },
  mark: { width: 2, height: 24, borderRadius: 1, backgroundColor: colors.muted, opacity: 0.5 },
  five: { height: 40, opacity: 1 },
  number: { position: "absolute", top: 50, width: 40, textAlign: "center" },
  needle: { position: "absolute", top: -6, height: 54, width: 4, borderRadius: 2, backgroundColor: colors.accent, alignSelf: "center" },
});
