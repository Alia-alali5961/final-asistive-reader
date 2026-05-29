import { API_URL } from "../config";

let currentAudio: HTMLAudioElement | null = null;
let chain: Promise<void> = Promise.resolve();

export function isSpeaking(): boolean {
  return currentAudio !== null && !currentAudio.paused && !currentAudio.ended;
}

export async function stopSpeaking(): Promise<void> {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = "";
    currentAudio = null;
  }
}

export async function speak(
  text: string,
  language: "en" | "ar" = "en"
): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) return;
  chain = chain.then(() => playOnce(trimmed, language));
  return chain;
}

export async function speakSequence(
  items: { text: string; language: "en" | "ar" }[],
  pauseMs: number
): Promise<void> {
  for (const item of items) {
    await speak(item.text, item.language);
    if (pauseMs > 0) await delay(pauseMs);
  }
}

async function playOnce(text: string, language: "en" | "ar"): Promise<void> {
  await stopSpeaking();

  const response = await fetch(`${API_URL}/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`TTS failed (${response.status}): ${errText}`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  currentAudio = audio;

  await new Promise<void>((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(url);
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Audio playback failed"));
    };
    audio.play().catch(reject);
  });
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
