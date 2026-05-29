export type SpeechListener = (transcript: string) => void;

type RecognitionCtor = new () => SpeechRecognition;

function getRecognitionCtor(): RecognitionCtor | null {
  const w = window as Window & {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export class VoiceListener {
  private recognition: SpeechRecognition | null = null;
  private enabled = false;
  private locale = "en-US";
  private onResult: SpeechListener;

  constructor(onResult: SpeechListener) {
    this.onResult = onResult;
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    this.recognition = new Ctor();
    this.recognition.continuous = true;
    this.recognition.interimResults = false;
    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      const last = event.results[event.results.length - 1];
      if (last?.isFinal) {
        const text = last[0]?.transcript ?? "";
        if (text.trim()) this.onResult(text);
      }
    };
    this.recognition.onend = () => {
      if (this.enabled) {
        try {
          this.recognition?.start();
        } catch {
          /* restart after end */
        }
      }
    };
    this.recognition.onerror = () => {
      if (this.enabled) {
        setTimeout(() => this.start(), 1200);
      }
    };
  }

  setLocale(language: "en" | "ar") {
    this.locale = language === "ar" ? "ar-SA" : "en-US";
    if (this.enabled) {
      this.stop();
      this.start();
    }
  }

  start() {
    if (!this.recognition) return;
    this.enabled = true;
    this.recognition.lang = this.locale;
    try {
      this.recognition.start();
    } catch {
      /* already started */
    }
  }

  stop() {
    this.enabled = false;
    try {
      this.recognition?.stop();
    } catch {
      /* ignore */
    }
  }
}
