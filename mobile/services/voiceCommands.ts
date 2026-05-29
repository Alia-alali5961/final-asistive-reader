export type AppLanguage = "en" | "ar";

export type VoiceAction =
  | { type: "set_language"; language: AppLanguage }
  | { type: "navigate"; screen: "document" | "road-signs" }
  | { type: "none" };

function normalize(raw: string): string {
  return raw.trim().toLowerCase().replace(/[.,!?]/g, "");
}

/** Map recognized speech to actions (Arabic + English). */
export function parseVoiceCommand(transcript: string): VoiceAction {
  const t = normalize(transcript);
  if (!t) return { type: "none" };

  // Language
  if (
    t.includes("عربي") ||
    t.includes("arabic") ||
    t === "ar"
  ) {
    return { type: "set_language", language: "ar" };
  }
  if (
    t.includes("english") ||
    t.includes("انجليزي") ||
    t.includes("إنجليزي") ||
    t === "en"
  ) {
    return { type: "set_language", language: "en" };
  }

  // Navigation
  if (t.includes("مستند") || t.includes("document")) {
    return { type: "navigate", screen: "document" };
  }
  if (
    t.includes("إشارات") ||
    t.includes("اشارات") ||
    t.includes("road sign") ||
    t.includes("signs")
  ) {
    return { type: "navigate", screen: "road-signs" };
  }

  return { type: "none" };
}

export function languageSwitchAck(language: AppLanguage): string {
  return language === "ar"
    ? "تم التبديل إلى اللغة العربية."
    : "Switched to English.";
}
