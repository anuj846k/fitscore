import { router } from "expo-router";
import { Linking, StyleSheet, View } from "react-native";
import { SITE } from "~/lib/site";
import { save } from "~/lib/store";
import { colors } from "~/lib/theme";
import { TabScreen } from "./tab-screen";
import { Button, Card, Icon, Txt } from "./ui";

const SENT = ["Your age and your sex", "Your test results", "Your voice, only when you ask a question"];

/** Before the first talk: what goes to the AI, and a clear yes or no. Nothing is sent before the yes. */
export function CoachConsent() {
  return (
    <TabScreen>
      <Txt kind="title">Meet your coach</Txt>
      <Txt>The coach is an AI. It explains your result and answers your questions out loud. It can be wrong, and it is not a doctor.</Txt>
      <Card style={styles.card}>
        <Txt kind="heading">For this, the app sends</Txt>
        {SENT.map((item) => (
          <View key={item} style={styles.item}>
            <Icon name="check" size={20} color={colors.accent} />
            <Txt color={colors.text} style={styles.text}>{item}</Txt>
          </View>
        ))}
        <Txt>It goes to our server and to Sarvam AI, a company that writes and speaks the answers for us. We use it only for your answer and do not keep it.</Txt>
      </Card>
      <Txt kind="small">You can change this in the settings at any time. Everything else in the app works without it.</Txt>
      <View style={styles.buttons}>
        <Button label="I agree" onPress={() => save({ coachAllowed: true })} />
        <Button look="dark" label="No, thanks" onPress={() => router.navigate("/")} />
        <Button look="plain" label="Read the privacy page" onPress={() => void Linking.openURL(`${SITE}/privacy`).catch(() => {})} style={styles.link} />
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  item: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  text: { flex: 1 },
  buttons: { gap: 8 },
  link: { minHeight: 48 },
});
