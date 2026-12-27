import type { LanguageCode } from "../languages/languages.ts";
import { callSarvam, type Answer } from "./call.ts";

/** An English line in another language, from Sarvam Translate. */
export function translation(line: string, language: LanguageCode): Promise<Answer> {
  const body = JSON.stringify({
    input: line,
    source_language_code: "en-IN",
    target_language_code: language,
    model: "sarvam-translate:v1",
  });
  return callSarvam("/translate", body, (json) => json.translated_text);
}
