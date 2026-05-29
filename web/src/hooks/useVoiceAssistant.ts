import { useCallback, useEffect, useRef, useState } from "react";
import {
  PAUSE_BETWEEN_MESSAGES_MS,
  WELCOME_SEQUENCE,
} from "../constants/welcomeMessages";
import { API_URL } from "../config";
import * as Tts from "../services/tts";
import {
  VoiceListener,
  isSpeechRecognitionSupported,
} from "../services/speechRecognition";
import {
  AppLanguage,
  languageSwitchAck,
  parseVoiceCommand,
} from "../services/voiceCommands";

export type Screen = "home" | "document" | "road-signs";
export type StatusMode = "loading" | "speaking" | "listening" | "processing" | "idle";

export function useVoiceAssistant() {
  const [screen, setScreen] = useState<Screen>("home");
  const [language, setLanguage] = useState<AppLanguage>("en");
  const [status, setStatus] = useState("Click Start to begin");
  const [statusMode, setStatusMode] = useState<StatusMode>("idle");
  const [welcomeDone, setWelcomeDone] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [backendReady, setBackendReady] = useState(false);

  const listenerRef = useRef<VoiceListener | null>(null);
  const handlingRef = useRef(false);

  const pauseListening = useCallback(() => {
    listenerRef.current?.stop();
    setListening(false);
  }, []);

  const startListeningLoop = useCallback(async () => {
    if (!welcomeDone || !listenerRef.current) return;
    listenerRef.current.setLocale(language);
    listenerRef.current.start();
    setListening(true);
    setStatusMode("listening");
  }, [welcomeDone, language]);

  const resumeListening = useCallback(async () => {
    if (!welcomeDone) return;
    const isAr = language === "ar";
    setStatus(isAr ? "أستمع… تحدث الآن" : "Listening… speak now");
    await startListeningLoop();
  }, [welcomeDone, language, startListeningLoop]);

  const handleCommand = useCallback(
    async (transcript: string) => {
      if (handlingRef.current || Tts.isSpeaking()) return;
      const action = parseVoiceCommand(transcript);
      if (action.type === "none") return;

      handlingRef.current = true;
      pauseListening();
      setStatusMode("speaking");

      if (action.type === "set_language") {
        setLanguage(action.language);
        await Tts.speak(languageSwitchAck(action.language), action.language);
      } else if (action.type === "navigate") {
        const isAr = language === "ar";
        const ack =
          action.screen === "document"
            ? isAr
              ? "فتح قارئ المستندات."
              : "Opening document reader."
            : isAr
              ? "فتح كاشف إشارات الطريق."
              : "Opening road signs.";
        await Tts.speak(ack, language);
        setScreen(action.screen === "document" ? "document" : "road-signs");
      }

      handlingRef.current = false;
      await resumeListening();
    },
    [language, pauseListening, resumeListening]
  );

  const handleCommandRef = useRef(handleCommand);
  handleCommandRef.current = handleCommand;

  const startApp = useCallback(async () => {
    setStatusMode("speaking");
    setStatus("Playing welcome…");
    try {
      await Tts.speakSequence(WELCOME_SEQUENCE, PAUSE_BETWEEN_MESSAGES_MS);
      setWelcomeDone(true);
      setStatus("Listening… speak now");
      if (listenerRef.current && isSpeechRecognitionSupported()) {
        listenerRef.current.setLocale("en");
        listenerRef.current.start();
        setListening(true);
        setStatusMode("listening");
      } else {
        setStatusMode("idle");
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to start app"
      );
      setStatusMode("idle");
    }
  }, []);

  useEffect(() => {
    if (!isSpeechRecognitionSupported()) {
      setError("Use Chrome or Edge for voice commands.");
    }

    listenerRef.current = new VoiceListener((text) => {
      void handleCommandRef.current(text);
    });

    let cancelled = false;

    (async () => {
      try {
        if (import.meta.env.PROD && !API_URL) {
          throw new Error(
            "Set GitHub secret VITE_API_URL to your deployed backend URL."
          );
        }
        const health = await fetch(`${API_URL}/health`);
        if (!health.ok) throw new Error("Backend not reachable");
        if (cancelled) return;
        setBackendReady(true);
        setStatus("Click Start to begin");
        setStatusMode("idle");
      } catch (e) {
        if (cancelled) return;
        setError(
          e instanceof Error
            ? e.message
            : "Start backend: cd backend && python app.py"
        );
        setStatus("Waiting for backend…");
        setStatusMode("idle");
      }
    })();

    return () => {
      cancelled = true;
      listenerRef.current?.stop();
      void Tts.stopSpeaking();
    };
  }, []);

  useEffect(() => {
    listenerRef.current?.setLocale(language);
  }, [language]);

  const setProcessing = () => {
    setStatusMode("processing");
    setStatus(language === "ar" ? "جاري المعالجة…" : "Processing…");
  };

  return {
    screen,
    setScreen,
    language,
    status,
    setStatus,
    statusMode,
    setStatusMode,
    welcomeDone,
    listening,
    error,
    setError,
    backendReady,
    pauseListening,
    resumeListening,
    startApp,
    setProcessing,
  };
}
