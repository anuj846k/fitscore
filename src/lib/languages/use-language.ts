import { useCallback, useEffect, useState } from "react";
import { useSaved } from "../store.ts";
import type { LanguageId } from "./languages.ts";
import { translate, type Texts } from "./translate.ts";

/** The chosen language, and `t`, which turns an English line into it. `shown` is the language that `t` gives now. */
export function useLanguage() {
  const language = useSaved()?.language ?? "en";
  const [loaded, setLoaded] = useState<{ language: LanguageId; texts: Texts } | null>(null);

  useEffect(() => {
    if (language === "en") return;
    let current = true;
    // Only the chosen language is downloaded. Until then, or without a connection, the lines stay in English.
    import(`./${language}.json`).then(
      (file: { default: Texts }) => current && setLoaded({ language, texts: file.default }),
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, [language]);

  const texts = loaded?.language === language ? loaded.texts : null;
  const t = useCallback((line: string) => (texts ? translate(texts, line) : line), [texts]);
  return { language, shown: texts ? language : ("en" as const), t };
}
