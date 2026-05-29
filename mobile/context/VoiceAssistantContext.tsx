import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type {
  SpeechResultsEvent,
  SpeechErrorEvent,
} from "@react-native-voice/voice";
import { useRouter } from "expo-router";
import { PAUSE_BETWEEN_MESSAGES_MS } from "@/constants/config";
import { WELCOME_SEQUENCE } from "@/constants/welcomeMessages";
import * as Tts from "@/services/elevenLabsTts";
import { loadVoice, type VoiceModule } from "@/services/voiceRecognition";
import {
  AppLanguage,
  languageSwitchAck,
  parseVoiceCommand,
} from "@/services/voiceCommands";

type VoiceAssistantContextValue = {
  language: AppLanguage;
  isListening: boolean;
  isSpeaking: boolean;
  welcomeDone: boolean;
  voiceReady: boolean;
  statusMessage: string;
  setLanguage: (lang: AppLanguage) => void;
  speak: (text: string, lang?: AppLanguage) => Promise<void>;
  pauseListening: () => Promise<void>;
  resumeListening: () => Promise<void>;
};

const VoiceAssistantContext =
  createContext<VoiceAssistantContextValue | null>(null);

export function VoiceAssistantProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [language, setLanguageState] = useState<AppLanguage>("en");
  const [isListening, setIsListening] = useState(false);
  const [welcomeDone, setWelcomeDone] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const voiceRef = useRef<VoiceModule | null>(null);
  const listeningEnabled = useRef(false);
  const handlingCommand = useRef(false);
  const mounted = useRef(true);

  const pauseListening = useCallback(async () => {
    listeningEnabled.current = false;
    const Voice = voiceRef.current;
    if (!Voice) return;
    try {
      await Voice.stop();
      await Voice.cancel();
    } catch {
      /* ignore */
    }
    setIsListening(false);
  }, []);

  const startListeningLoop = useCallback(async () => {
    const Voice = voiceRef.current;
    if (!Voice || !listeningEnabled.current || !mounted.current) return;
    if (Tts.isSpeaking() || handlingCommand.current) return;

    try {
      const locale = language === "ar" ? "ar-SA" : "en-US";
      await Voice.start(locale);
      setIsListening(true);
    } catch (e) {
      console.warn("Voice.start error", e);
      setTimeout(() => {
        if (listeningEnabled.current) startListeningLoop();
      }, 1500);
    }
  }, [language]);

  const resumeListening = useCallback(async () => {
    if (!welcomeDone || !voiceRef.current) return;
    listeningEnabled.current = true;
    await startListeningLoop();
  }, [welcomeDone, startListeningLoop]);

  const handleTranscript = useCallback(
    async (transcript: string) => {
      if (!transcript || handlingCommand.current || Tts.isSpeaking()) return;

      handlingCommand.current = true;
      await pauseListening();

      const action = parseVoiceCommand(transcript);

      if (action.type === "set_language") {
        setLanguageState(action.language);
        await Tts.speak(
          languageSwitchAck(action.language),
          action.language
        );
      } else if (action.type === "navigate") {
        const ack =
          action.screen === "document"
            ? language === "ar"
              ? "فتح قارئ المستندات."
              : "Opening document reader."
            : language === "ar"
              ? "فتح كاشف إشارات الطريق."
              : "Opening road signs.";
        await Tts.speak(ack, language);

        if (action.screen === "document") {
          router.push("/document-reader");
        } else {
          router.push("/road-signs");
        }
      }

      handlingCommand.current = false;
      if (listeningEnabled.current) {
        await startListeningLoop();
      }
    },
    [language, pauseListening, router, startListeningLoop]
  );

  useEffect(() => {
    mounted.current = true;

    (async () => {
      const Voice = await loadVoice();
      voiceRef.current = Voice;
      setVoiceReady(!!Voice);

      if (Voice) {
        Voice.onSpeechResults = (e: SpeechResultsEvent) => {
          const text = e.value?.[0];
          if (text) handleTranscript(text);
        };
        Voice.onSpeechEnd = () => {
          setIsListening(false);
          if (
            listeningEnabled.current &&
            !Tts.isSpeaking() &&
            !handlingCommand.current
          ) {
            setTimeout(() => startListeningLoop(), 400);
          }
        };
        Voice.onSpeechError = (e: SpeechErrorEvent) => {
          console.warn("Voice error", e.error);
          setIsListening(false);
          if (listeningEnabled.current) {
            setTimeout(() => startListeningLoop(), 1200);
          }
        };
      } else {
        setStatusMessage(
          "Voice needs a dev build. Run: npx expo run:android"
        );
      }

      try {
        await Tts.speakSequence(WELCOME_SEQUENCE, PAUSE_BETWEEN_MESSAGES_MS);
      } catch (e) {
        console.warn("Welcome TTS failed", e);
        setStatusMessage(
          "Cannot reach backend for voice. Check EXPO_PUBLIC_API_URL."
        );
      }

      if (!mounted.current) return;
      setWelcomeDone(true);

      if (Voice) {
        listeningEnabled.current = true;
        await startListeningLoop();
      }
    })();

    return () => {
      mounted.current = false;
      listeningEnabled.current = false;
      const Voice = voiceRef.current;
      if (Voice) {
        Voice.destroy().then(Voice.removeAllListeners);
      }
      Tts.stopSpeaking();
    };
  }, [handleTranscript, startListeningLoop]);

  const speak = useCallback(
    async (text: string, lang?: AppLanguage) => {
      await pauseListening();
      await Tts.speak(text, lang ?? language);
      if (welcomeDone && listeningEnabled.current) {
        await startListeningLoop();
      }
    },
    [language, pauseListening, startListeningLoop, welcomeDone]
  );

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
  }, []);

  return (
    <VoiceAssistantContext.Provider
      value={{
        language,
        isListening,
        isSpeaking: Tts.isSpeaking(),
        welcomeDone,
        voiceReady,
        statusMessage,
        setLanguage,
        speak,
        pauseListening,
        resumeListening,
      }}
    >
      {children}
    </VoiceAssistantContext.Provider>
  );
}

export function useVoiceAssistant(): VoiceAssistantContextValue {
  const ctx = useContext(VoiceAssistantContext);
  if (!ctx) {
    throw new Error("useVoiceAssistant must be used within VoiceAssistantProvider");
  }
  return ctx;
}
