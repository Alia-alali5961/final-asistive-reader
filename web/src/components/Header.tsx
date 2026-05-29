import { BookOpen } from "lucide-react";
import type { AppLanguage } from "../services/voiceCommands";

type Props = {
  language: AppLanguage;
  subtitle?: string;
};

export function Header({ language, subtitle }: Props) {
  const isAr = language === "ar";

  return (
    <header className="header">
      <div className="logo-mark" aria-hidden>
        <BookOpen size={26} strokeWidth={2.25} />
      </div>
      <div className="header-text">
        <h1>{isAr ? "القارئ المساعد" : "Assistive Reader"}</h1>
        <p>
          {subtitle ??
            (isAr
              ? "مساعد صوتي للقراءة وإشارات الطريق"
              : "Voice assistant for reading & road signs")}
        </p>
      </div>
    </header>
  );
}
