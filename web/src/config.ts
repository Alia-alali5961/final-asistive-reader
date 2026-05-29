/** Backend URL — required on GitHub Pages. Empty = same origin (local dev proxy). */
export const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
