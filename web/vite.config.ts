import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** GitHub project pages: /repo-name/ — set in CI or .env */
const base = process.env.VITE_BASE_PATH || "/";

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/tts": "http://127.0.0.1:5000",
      "/ocr": "http://127.0.0.1:5000",
      "/health": "http://127.0.0.1:5000",
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
