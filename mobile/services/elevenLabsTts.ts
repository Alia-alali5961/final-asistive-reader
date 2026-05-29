import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";
import { API_URL } from "@/constants/config";

let currentSound: Audio.Sound | null = null;
let playbackChain: Promise<void> = Promise.resolve();

/**
 * Single ElevenLabs voice pipeline — stops previous audio before playing new.
 * All speak calls are serialized (no overlap).
 */
export async function speak(
  text: string,
  language: "en" | "ar" = "en"
): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) return;

  playbackChain = playbackChain.then(() => playOnce(trimmed, language));
  return playbackChain;
}

export async function speakSequence(
  items: { text: string; language: "en" | "ar" }[],
  pauseMs: number
): Promise<void> {
  for (const item of items) {
    await speak(item.text, item.language);
    if (pauseMs > 0) {
      await delay(pauseMs);
    }
  }
}

export function isSpeaking(): boolean {
  return currentSound !== null;
}

export async function stopSpeaking(): Promise<void> {
  if (currentSound) {
    try {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
    } catch {
      /* already stopped */
    }
    currentSound = null;
  }
}

async function playOnce(text: string, language: "en" | "ar"): Promise<void> {
  await stopSpeaking();

  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    staysActiveInBackground: false,
    shouldDuckAndroid: true,
  });

  const response = await fetch(`${API_URL}/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`TTS failed (${response.status}): ${errText}`);
  }

  const base64 = arrayBufferToBase64(await response.arrayBuffer());
  const uri = `${FileSystem.cacheDirectory}tts-${Date.now()}.mp3`;
  await FileSystem.writeAsStringAsync(uri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { sound } = await Audio.Sound.createAsync(
    { uri },
    { shouldPlay: true }
  );
  currentSound = sound;

  await new Promise<void>((resolve, reject) => {
    sound.setOnPlaybackStatusUpdate((status) => {
      if (!status.isLoaded) return;
      if (status.didJustFinish) {
        sound.unloadAsync().catch(() => {});
        if (currentSound === sound) currentSound = null;
        FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
        resolve();
      }
      if ("error" in status && status.error) {
        reject(new Error(status.error));
      }
    });
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunk = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}
