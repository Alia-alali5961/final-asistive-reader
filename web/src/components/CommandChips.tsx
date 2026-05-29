import { FileText, Languages, Signpost } from "lucide-react";
import type { AppLanguage } from "../services/voiceCommands";

type Props = { language: AppLanguage };

export function CommandChips({ language }: Props) {
  const isAr = language === "ar";

  const commands = isAr
    ? [
        { icon: Languages, label: "عربي" },
        { icon: Languages, label: "انجليزي" },
        { icon: FileText, label: "مستند" },
        { icon: Signpost, label: "إشارات" },
      ]
    : [
        { icon: Languages, label: "English" },
        { icon: Languages, label: "عربي" },
        { icon: FileText, label: "مستند" },
        { icon: Signpost, label: "إشارات" },
      ];

  return (
    <div>
      <p className="section-title">
        {isAr ? "أوامر صوتية" : "Voice commands"}
      </p>
      <div className="command-grid">
        {commands.map(({ icon: Icon, label }) => (
          <span key={label} className="chip">
            <Icon size={15} strokeWidth={2.25} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
