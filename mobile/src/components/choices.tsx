import { Pressable, StyleSheet, View } from "react-native";
import { COACH_IDS, COACHES, type CoachChoice } from "@/lib/coach/coaches";
import { LANGUAGE_IDS, LANGUAGES, type LanguageId } from "@/lib/languages/languages";
import { colors } from "~/lib/theme";
import { Txt } from "./ui";

type OptionProps = { label: string; text?: string; chosen: boolean; onPress: () => void };

/** One large answer to a question. */
export function Option({ label, text, chosen, onPress }: OptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={chosen}
      accessibilityLabel={text ? `${label}. ${text}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.option, chosen && styles.chosen, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      <Txt kind="heading" color={chosen ? colors["on-accent"] : colors.text}>{label}</Txt>
      {text && <Txt kind="small" color={chosen ? colors["on-accent-muted"] : colors.muted}>{text}</Txt>}
    </Pressable>
  );
}

const ABOUT: Record<CoachChoice, string> = {
  calm: `Kind and clear, in ${LANGUAGE_IDS.length} languages.`,
  ustad: "Strict, funny and loud. Speaks Hindi.",
  off: "Only a soft tick for each rep.",
};

export function CoachChoices({ value, onChange }: { value: CoachChoice; onChange: (coach: CoachChoice) => void }) {
  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {COACH_IDS.map((id) => (
        <Option key={id} label={COACHES[id].name} text={ABOUT[id]} chosen={value === id} onPress={() => onChange(id)} />
      ))}
      <Option label="Nobody" text={ABOUT.off} chosen={value === "off"} onPress={() => onChange("off")} />
    </View>
  );
}

export function LanguageChoices({ value, onChange }: { value: LanguageId; onChange: (language: LanguageId) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Language of the coach" style={styles.chips}>
      {LANGUAGE_IDS.map((id) => (
        <Pressable
          key={id}
          accessibilityRole="radio"
          aria-checked={value === id}
          onPress={() => onChange(id)}
          style={[styles.chip, value === id && styles.chosen]}
        >
          {/* The system font draws these scripts. */}
          <Txt color={value === id ? colors["on-accent"] : colors.text}>{LANGUAGES[id].name}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

const DAYS = [
  { day: 1, letter: "M", name: "Monday" },
  { day: 2, letter: "T", name: "Tuesday" },
  { day: 3, letter: "W", name: "Wednesday" },
  { day: 4, letter: "T", name: "Thursday" },
  { day: 5, letter: "F", name: "Friday" },
  { day: 6, letter: "S", name: "Saturday" },
  { day: 0, letter: "S", name: "Sunday" },
];

/** Most rest days in a week. With more, there is no habit. */
const MOST_REST = 4;

function restWords(days: number[]): string {
  const names = DAYS.filter(({ day }) => days.includes(day)).map(({ name }) => name);
  if (names.length === 0) return "You have no rest days.";
  const last = names.pop();
  return `You rest on ${names.length > 0 ? `${names.join(", ")} and ${last}` : last}.`;
}

export function RestDays({ value, onChange }: { value: number[]; onChange: (days: number[]) => void }) {
  return (
    <View style={styles.rest}>
      <View style={styles.days}>
        {DAYS.map(({ day, letter, name }) => {
          const rest = value.includes(day);
          return (
            <Pressable
              key={day}
              accessibilityRole="checkbox"
              aria-checked={rest}
              accessibilityLabel={`${name}, rest`}
              disabled={!rest && value.length >= MOST_REST}
              onPress={() => onChange(rest ? value.filter((d) => d !== day) : [...value, day])}
              hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
              style={[styles.dayButton, rest && styles.chosen]}
            >
              <Txt kind="strong" color={rest ? colors["on-accent"] : colors.text}>{letter}</Txt>
            </Pressable>
          );
        })}
      </View>
      <Txt style={styles.restWords}>{restWords(value)}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  option: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 24, paddingVertical: 16, paddingHorizontal: 20, gap: 2, minHeight: 68, justifyContent: "center" },
  chosen: { backgroundColor: colors.accent, borderColor: colors.accent },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 48, borderRadius: 24, paddingHorizontal: 16, justifyContent: "center", backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.raised },
  rest: { gap: 14 },
  restWords: { textAlign: "center" },
  days: { flexDirection: "row", justifyContent: "space-between", gap: 4 },
  dayButton: { flex: 1, maxWidth: 48, aspectRatio: 1, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: colors.raised, borderWidth: 2, borderColor: colors.raised },
});
