import { useEffect, useState } from "react";
import { BackHandler, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { CoachChoice } from "@/lib/coach/coaches";
import type { LanguageId } from "@/lib/languages/languages";
import type { Sex } from "@/lib/score/levels";
import { DOCTOR_RULE, MEDICAL_NOTE, STOP_RULE } from "@/lib/safety";
import { AgeRuler } from "~/components/age-ruler";
import { CoachChoices, LanguageChoices, Option, RestDays } from "~/components/choices";
import { Stage } from "~/components/figure/stage";
import { Button, RoundButton, Txt } from "~/components/ui";
import { EMPTY } from "~/lib/saved";
import { save } from "~/lib/store";
import { colors, GUTTER } from "~/lib/theme";

/** The ruler starts here. People slide it to their own age. */
const START_AGE = 28;

/** The first run: one question on each page. */
export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const [sex, setSex] = useState<Sex | null>(null);
  const [age, setAge] = useState(START_AGE);
  const [restDays, setRestDays] = useState(EMPTY.restDays);
  const [coach, setCoach] = useState<CoachChoice>(EMPTY.coach);
  const [language, setLanguage] = useState<LanguageId>(EMPTY.language);

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (page === 0) return false;
      setPage(page - 1);
      return true;
    });
    return () => back.remove();
  }, [page]);

  const pages = [
    {
      title: "What’s your fitness score?",
      text: "Your phone counts your reps. You get one score out of 100, and one small challenge a day.",
      body: <Stage move="wave" words="Hi! Poke me." style={styles.hero} />,
      button: "Let’s find out",
    },
    {
      title: "Which chart fits you?",
      text: "Fitness charts are different for men and women. The women’s push-up chart is for push-ups from the knees.",
      body: (
        <View accessibilityRole="radiogroup" style={styles.list}>
          <Option label="Man" chosen={sex === "man"} onPress={() => setSex("man")} />
          <Option label="Woman" chosen={sex === "woman"} onPress={() => setSex("woman")} />
        </View>
      ),
      waits: sex === null,
    },
    { title: "How old are you?", text: "Your score is fair for your age.", body: <AgeRuler value={age} onChange={setAge} /> },
    {
      title: "When do you rest?",
      text: "Tap the days you want off. A rest day never breaks your streak.",
      body: (
        <View style={styles.rest}>
          <Stage move="sleep" words="Zzz…" style={{ height: Math.min(200, height * 0.24), minHeight: 120 }} />
          <RestDays value={restDays} onChange={setRestDays} />
        </View>
      ),
    },
    {
      title: "Who counts with you?",
      text: "The voice counts out loud and corrects your form.",
      body: (
        <View style={styles.rest}>
          <CoachChoices value={coach} onChange={setCoach} />
          {coach === "calm" && <LanguageChoices value={language} onChange={setLanguage} />}
        </View>
      ),
    },
    {
      title: "Safety first",
      text: MEDICAL_NOTE,
      body: (
        <View style={styles.list}>
          {[DOCTOR_RULE, "Warm up, and clear some space around you.", STOP_RULE].map((rule) => (
            <View key={rule} style={styles.rule}>
              <Txt color={colors.text}>{rule}</Txt>
            </View>
          ))}
          <Txt kind="small">We do not know who you are. Your answers and results stay on this phone and in the backup of your own Google account. Only the coach needs a part of them, and it asks you first.</Txt>
        </View>
      ),
      button: "I’m well enough. Start!",
    },
  ];
  const { title, text, body, button = "Continue", waits = false } = pages[page];

  function next() {
    if (page < pages.length - 1) setPage(page + 1);
    else if (sex) save({ profile: { age, sex }, restDays, coach, language });
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) }]}>
      {page > 0 && (
        <View style={styles.top}>
          <RoundButton name="back" label="Back" onPress={() => setPage(page - 1)} />
          <View accessible accessibilityRole="image" accessibilityLabel={`Question ${page} of ${pages.length - 1}`} style={styles.track}>
            <View style={[styles.done, { width: `${(page / (pages.length - 1)) * 100}%` }]} />
          </View>
        </View>
      )}
      <ScrollView key={page} contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        {page === 0 && body}
        <View style={styles.words}>
          <Txt kind="title" style={page === 0 ? styles.first : null}>{title}</Txt>
          <Txt>{text}</Txt>
        </View>
        {page > 0 && <View style={styles.body}>{body}</View>}
      </ScrollView>
      <Button label={button} disabled={waits} onPress={next} style={styles.next} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, width: "100%", maxWidth: 560, alignSelf: "center" },
  top: { flexDirection: "row", alignItems: "center", gap: 16, marginHorizontal: GUTTER },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.raised, marginRight: 8 },
  done: { height: 6, borderRadius: 3, backgroundColor: colors.accent },
  page: { flexGrow: 1, gap: 28, paddingVertical: 20, paddingHorizontal: GUTTER },
  next: { marginHorizontal: GUTTER },
  hero: { flexGrow: 1, minHeight: 320 },
  words: { gap: 10 },
  first: { fontSize: 46, lineHeight: 46 },
  body: { flex: 1, justifyContent: "center" },
  list: { gap: 10 },
  rest: { gap: 24 },
  rule: { backgroundColor: colors.card, borderRadius: 20, padding: 16 },
});
