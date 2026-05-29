# Assistive Reader

Voice-first accessibility app with **ElevenLabs** text-to-speech (Arabic + English), continuous voice commands, document OCR reading, and road sign detection.

## Architecture

```
mobile/ (Expo React Native)  →  backend/ (Flask)  →  ElevenLabs API
         │                              │
    play MP3 via expo-av          /tts, /ocr
    listen via @react-native-voice/voice
```

- **One voice** for welcome, commands, OCR output, and road signs (same `ELEVENLABS_VOICE_ID`).
- **No Expo Speech** for playback.
- Listening starts **only after** welcome playback finishes.
- Speech is **serialized** — no overlapping TTS.

## Quick start (web — recommended)

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
copy .env.example .env          # add your ElevenLabs key
python app.py
```

### 2. Web app

```bash
cd web
npm install
npm run dev
```

Open **http://localhost:5173** in **Chrome or Edge** (voice recognition).

**Production (single server):**

```bash
cd web && npm run build
cd ../backend && python app.py
```

Open **http://localhost:5000**

## Deploy to GitHub Pages

GitHub Pages hosts **only the web UI**. Flask (TTS/OCR) must run elsewhere (e.g. [Render](https://render.com) with `render.yaml` in this repo).

### 1. Deploy backend (Render)

1. Push repo to GitHub.
2. Render → New → Blueprint → connect repo.
3. Set `ELEVENLABS_API_KEY` in Render dashboard.
4. Copy your API URL, e.g. `https://assistive-reader-api.onrender.com`.

### 2. GitHub Pages (frontend)

1. Repo → **Settings** → **Pages** → Source: **GitHub Actions**.
2. Repo → **Settings** → **Secrets** → Actions → New secret:
   - `VITE_API_URL` = your Render URL (HTTPS, no trailing slash).
3. Push to `main` — workflow `.github/workflows/deploy-pages.yml` runs automatically.
4. Site URL: `https://YOUR_USERNAME.github.io/REPO_NAME/`

On Render, set `CORS_ORIGINS` to your Pages URL, e.g.  
`https://YOUR_USERNAME.github.io`

### Mobile (optional)

```bash
cd mobile
npm install
npx expo run:android
```

## Voice flow (on launch)

1. "Hello, welcome to Assistive Reader."
2. "For English, say English."
3. "مرحباً بك في تطبيق القارئ المساعد."
4. "لاختيار اللغة العربية، قل عربي."
5. "لقراءة المستندات، قل مستند."
6. "لاكتشاف إشارات الطريق، قل إشارات."

Then continuous listening starts automatically.

## Voice commands

| Command | Action |
|---------|--------|
| عربي | Arabic UI + TTS |
| English / انجليزي | English |
| مستند | Document Reader (camera auto-capture) |
| إشارات | Road Signs |

## Integrate your existing code

1. **OCR** — Replace the stub in `backend/app.py` → `ocr()` with your working models.
2. **Road signs** — Replace `detectSign()` in `mobile/app/road-signs.tsx` with your detection logic.
3. **GitHub** — Clone your repo and copy this project in, or push this folder to your account.

## Security

- Never commit `backend/.env` (API key).
- Rotate your ElevenLabs key if it was shared in chat.

## API

### `POST /tts`

```json
{ "text": "Hello", "language": "en" }
```

Returns `audio/mpeg`.

### `POST /ocr`

`multipart/form-data` with field `image` → `{ "text": "..." }`.
