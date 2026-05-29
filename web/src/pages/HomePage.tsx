import { FileText, Signpost } from "lucide-react";
import { Alert } from "../components/Alert";
import { CommandChips } from "../components/CommandChips";
import { Header } from "../components/Header";
import { StatusHero } from "../components/StatusHero";
import type { StatusMode } from "../hooks/useVoiceAssistant";
import type { AppLanguage } from "../services/voiceCommands";

type Props = {
  language: AppLanguage;
  status: string;
  statusMode: StatusMode;
  error: string;
  backendReady: boolean;
  welcomeDone: boolean;
  onStart: () => void;
  onOpenDocument: () => void;
  onOpenSigns: () => void;
};

export function HomePage({
  language,
  status,
  statusMode,
  error,
  backendReady,
  welcomeDone,
  onStart,
  onOpenDocument,
  onOpenSigns,
}: Props) {
  const isAr = language === "ar";

  return (
    <div className="shell">
      <Header language={language} />

      <StatusHero
        mode={statusMode}
        label={status}
        sub={
          statusMode === "listening"
            ? isAr
              ? "جرب قول مستند أو إشارات"
              : "Try saying document or road signs"
            : undefined
        }
      />

      {error && <Alert variant="error">{error}</Alert>}

      {backendReady && !welcomeDone && (
        <div style={{ marginBottom: "2rem", textAlign: "center" }}>
          <button
            type="button"
            onClick={onStart}
            style={{
              padding: "0.75rem 2rem",
              fontSize: "1rem",
              borderRadius: "0.5rem",
              border: "none",
              backgroundColor: "#3b82f6",
              color: "white",
              cursor: "pointer",
              fontWeight: "500",
            }}
          >
            {isAr ? "ابدأ" : "Start"}
          </button>
        </div>
      )}

      <CommandChips language={language} />

      <p className="section-title">{isAr ? "أو يدوياً" : "Or tap a tool"}</p>
      <div className="feature-grid">
        <button type="button" className="feature-card" onClick={onOpenDocument}>
          <div className="feature-icon doc">
            <FileText size={24} strokeWidth={2} />
          </div>
          <h3>{isAr ? "قارئ المستندات" : "Document reader"}</h3>
          <p>
            {isAr
              ? "صوّر أو ارفع صورة — يقرأ النص بصوت واضح"
              : "Capture or upload — text read aloud"}
          </p>
        </button>

        <button type="button" className="feature-card" onClick={onOpenSigns}>
          <div className="feature-icon signs">
            <Signpost size={24} strokeWidth={2} />
          </div>
          <h3>{isAr ? "إشارات الطريق" : "Road signs"}</h3>
          <p>
            {isAr
              ? "اكتشف الإشارات واسمع الوصف"
              : "Detect signs and hear descriptions"}
          </p>
        </button>
      </div>

      <p className="footer-note">
        {isAr
          ? "Chrome أو Edge · صوت ElevenLabs"
          : "Best in Chrome or Edge · Powered by ElevenLabs"}
      </p>
    </div>
  );
}
