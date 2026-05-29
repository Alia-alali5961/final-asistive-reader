"""
Assistive Reader — Flask backend
Secure proxy for ElevenLabs TTS and OCR endpoints.
"""

import io
import os
from pathlib import Path

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_file, send_from_directory
from flask_cors import CORS

load_dotenv()

STATIC_DIR = Path(__file__).resolve().parent / "static"
app = Flask(__name__)

_cors_origins = os.getenv("CORS_ORIGINS", "*")
CORS(
    app,
    origins=[o.strip() for o in _cors_origins.split(",") if o.strip()],
    supports_credentials=False,
)

ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY", "")
ELEVENLABS_VOICE_ID = os.getenv(
    "ELEVENLABS_VOICE_ID", "EXAVITQu4vr4xnSDxMaL"
)  # Sarah — multilingual
ELEVENLABS_URL = (
    f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVENLABS_VOICE_ID}"
)


def _require_api_key():
    if not ELEVENLABS_API_KEY:
        return jsonify({"error": "ELEVENLABS_API_KEY not configured"}), 500
    return None


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/tts", methods=["POST"])
def text_to_speech():
    """
    Body JSON: { "text": "...", "language": "en" | "ar" (optional) }
    Returns: audio/mpeg (MP3)
    """
    err = _require_api_key()
    if err:
        return err

    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify({"error": "text is required"}), 400

    language = data.get("language", "en")

    # eleven_multilingual_v2 handles Arabic and English with the same voice
    payload = {
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {
            "stability": 0.5,
            "similarity_boost": 0.75,
        },
    }

    headers = {
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": ELEVENLABS_API_KEY,
    }

    try:
        resp = requests.post(
            ELEVENLABS_URL, json=payload, headers=headers, timeout=60
        )
        resp.raise_for_status()
    except requests.RequestException as exc:
        detail = str(exc)
        if hasattr(exc, "response") and exc.response is not None:
            detail = exc.response.text[:500]
        return jsonify({"error": "ElevenLabs request failed", "detail": detail}), 502

    return send_file(
        io.BytesIO(resp.content),
        mimetype="audio/mpeg",
        as_attachment=False,
        download_name="speech.mp3",
    )


@app.route("/ocr", methods=["POST"])
def ocr():
    """
    Accepts multipart image upload.
    Replace the stub below with your existing OCR pipeline.
    """
    if "image" not in request.files:
        return jsonify({"error": "image file required"}), 400

    image_file = request.files["image"]
    if not image_file.filename:
        return jsonify({"error": "empty image"}), 400

    # --- STUB: plug in your real OCR models here ---
    # Example: run Tesseract / custom model on image bytes
    # detected_text = your_ocr_pipeline(image_file.read())
    detected_text = (
        "This is sample detected text. "
        "Replace backend/ocr logic with your working OCR implementation."
    )

    return jsonify({"text": detected_text})


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_web(path: str):
    """Serve built web app from backend/static (run: cd web && npm run build)."""
    if path.startswith(("tts", "ocr", "health")):
        return jsonify({"error": "not found"}), 404
    target = STATIC_DIR / path
    if path and target.is_file():
        return send_from_directory(STATIC_DIR, path)
    index = STATIC_DIR / "index.html"
    if index.is_file():
        return send_from_directory(STATIC_DIR, "index.html")
    return jsonify(
        {
            "message": "Web UI not built. Run: cd web && npm install && npm run build",
            "dev": "Or: cd web && npm run dev (port 5173)",
        }
    ), 200


if __name__ == "__main__":
    port = int(os.getenv("FLASK_PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "0") == "1"
    app.run(host="0.0.0.0", port=port, debug=debug)
