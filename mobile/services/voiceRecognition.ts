import { Platform } from "react-native";
import type VoiceType from "@react-native-voice/voice";

export type VoiceModule = typeof VoiceType;

let cached: VoiceModule | null | undefined;

/** Voice requires a dev build — not Expo Go or web. */
export function canUseVoice(): boolean {
  return Platform.OS === "ios" || Platform.OS === "android";
}

export async function loadVoice(): Promise<VoiceModule | null> {
  if (!canUseVoice()) return null;
  if (cached !== undefined) return cached;
  try {
    const mod = await import("@react-native-voice/voice");
    cached = mod.default;
    return cached;
  } catch (e) {
    console.warn("Voice module unavailable (use expo run:android)", e);
    cached = null;
    return null;
  }
}
