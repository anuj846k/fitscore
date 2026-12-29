import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MEDICAL_NOTE } from "@/lib/safety";
import { AgeRuler } from "~/components/age-ruler";
import { CoachChoices, LanguageChoices, Option, RestDays } from "~/components/choices";
import { Button, RoundButton, Txt } from "~/components/ui";
import { SITE } from "~/lib/site";
import { forgetEverything, save, useSaved } from "~/lib/store";
import { colors, GUTTER } from "~/lib/theme";

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { profile, restDays, coach, language, coachAllowed } = useSaved();
  const [sure, setSure] = useState(false);
  if (!profile) return null;

  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
      <RoundButton name="back" label="Back" onPress={() => router.back()} />
      <Txt kind="title">Settings</Txt>

      <Part title="Rest days">
        <RestDays value={restDays} onChange={(days) => save({ restDays: days })} />
      </Part>
      <Part title="Coach">
        <CoachChoices value={coach} onChange={(choice) => save({ coach: choice })} />
        {coach === "calm" && <LanguageChoices value={language} onChange={(choice) => save({ language: choice })} />}
      </Part>
      {coachAllowed && (
        <Part title="Coach and your data">
          <Txt>You allowed the coach to use your age, sex, results and spoken questions. It sends them to our server and to Sarvam AI.</Txt>
          <Button look="dark" label="Do not allow it anymore" onPress={() => save({ coachAllowed: false })} />
        </Part>
      )}
      <Part title="Your chart">
        <View accessibilityRole="radiogroup" style={styles.pair}>
          <View style={styles.half}><Option label="Man" chosen={profile.sex === "man"} onPress={() => save({ profile: { ...profile, sex: "man" } })} /></View>
          <View style={styles.half}><Option label="Woman" chosen={profile.sex === "woman"} onPress={() => save({ profile: { ...profile, sex: "woman" } })} /></View>
        </View>
        <AgeRuler value={profile.age} onChange={(age) => save({ profile: { ...profile, age } })} />
      </Part>
      <Part title="About">
        <Txt kind="small">{MEDICAL_NOTE}</Txt>
        <Button look="dark" label="Privacy" onPress={() => void Linking.openURL(`${SITE}/privacy`).catch(() => {})} />
        <Button look="dark" label="Safety" onPress={() => void Linking.openURL(`${SITE}/disclaimer`).catch(() => {})} />
        <Button look="dark" label="How scoring works" onPress={() => void Linking.openURL(`${SITE}/scoring`).catch(() => {})} />
        {sure ? (
          <View style={styles.sure}>
            <Txt color={colors.text}>This deletes your streak, results and settings from this phone. You cannot undo it.</Txt>
            <Button label="Delete everything" onPress={forgetEverything} style={{ backgroundColor: colors.poor }} />
            <Button look="dark" label="Keep my data" onPress={() => setSure(false)} />
          </View>
        ) : (
          <Button look="plain" color={colors.poor} label="Delete my data" onPress={() => setSure(true)} />
        )}
      </Part>
    </ScrollView>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.part}>
      <Txt kind="heading">{title}</Txt>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 28, paddingHorizontal: GUTTER, width: "100%", maxWidth: 560, alignSelf: "center" },
  part: { gap: 14 },
  pair: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
  sure: { gap: 10, backgroundColor: colors.card, borderRadius: 24, padding: 16 },
});
