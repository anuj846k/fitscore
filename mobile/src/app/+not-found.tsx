import { router } from "expo-router";
import { Trouble } from "~/components/trouble";
import { useSaved } from "~/lib/store";

export default function NotFound() {
  const home = useSaved().profile ? "/" : "/welcome";
  return <Trouble title="This page is not here" text="The link may be old or not complete." button="Open FitScore" onPress={() => router.replace(home)} />;
}
