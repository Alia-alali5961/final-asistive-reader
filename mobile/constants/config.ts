import Constants from "expo-constants";

/** Backend base URL — set EXPO_PUBLIC_API_URL in .env */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:5000";

export const PAUSE_BETWEEN_MESSAGES_MS = 600;
