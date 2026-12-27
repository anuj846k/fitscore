/** The languages the coach speaks. `voice` is a Sarvam Bulbul voice made for that language. */
export const LANGUAGES = {
  en: { name: "English", code: "en-IN", voice: "sunny_en_social" },
  hi: { name: "हिन्दी", code: "hi-IN", voice: "kabir_hi_conversational" },
  bn: { name: "বাংলা", code: "bn-IN", voice: "arnab_bn_conversation" },
  mr: { name: "मराठी", code: "mr-IN", voice: "nilesh_mr_conversation" },
  te: { name: "తెలుగు", code: "te-IN", voice: "charan_te_companion" },
  ta: { name: "தமிழ்", code: "ta-IN", voice: "gokul_ta_narration" },
  gu: { name: "ગુજરાતી", code: "gu-IN", voice: "bhavik_gu_conversation" },
  kn: { name: "ಕನ್ನಡ", code: "kn-IN", voice: "chetan_kn_conversation" },
  ml: { name: "മലയാളം", code: "ml-IN", voice: "midhun_ml_companion" },
  pa: { name: "ਪੰਜਾਬੀ", code: "pa-IN", voice: "anand_pa_conversation" },
  // Sarvam uses od-IN for Odia. The web uses "or".
  or: { name: "ଓଡ଼ିଆ", code: "od-IN", voice: "niranjan_or_companion" },
} as const;

export type LanguageId = keyof typeof LANGUAGES;
export type LanguageCode = (typeof LANGUAGES)[LanguageId]["code"];

export const LANGUAGE_IDS = Object.keys(LANGUAGES) as LanguageId[];
/** The languages that need a translation file and their own recordings. */
export const TRANSLATED_IDS = LANGUAGE_IDS.filter((id): id is Exclude<LanguageId, "en"> => id !== "en");
export const isLanguageId = (id: unknown): id is LanguageId => typeof id === "string" && Object.hasOwn(LANGUAGES, id);
