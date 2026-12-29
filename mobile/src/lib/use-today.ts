import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { localToday } from "@/lib/calendar";

const CHECK_MS = 20_000;

/** Today as YYYY-MM-DD. It changes at midnight, also when the app stays open or comes back from the background. */
export function useToday(): string {
  const [today, setToday] = useState(localToday);
  useEffect(() => {
    const check = () => setToday(localToday());
    const timer = setInterval(check, CHECK_MS);
    const listener = AppState.addEventListener("change", check);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return today;
}
