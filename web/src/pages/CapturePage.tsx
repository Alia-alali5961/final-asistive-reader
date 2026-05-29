import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, ScanText, Signpost, Upload } from "lucide-react";
import { Alert } from "../components/Alert";
import { StatusHero } from "../components/StatusHero";
import type { Screen, StatusMode } from "../hooks/useVoiceAssistant";
import { runOcr } from "../services/ocr";
import * as Tts from "../services/tts";
import type { AppLanguage } from "../services/voiceCommands";

type Props = {
  screen: Extract<Screen, "document" | "road-signs">;
  language: AppLanguage;
  status: string;
  statusMode: StatusMode;
  error: string;
  setError: (msg: string) => void;
  pauseListening: () => void;
  resumeListening: () => void;
  setProcessing: () => void;
  onHome: () => void;
};

export function CapturePage({
  screen,
  language,
  status,
  statusMode,
  error,
  setError,
  pauseListening,
  resumeListening,
  setProcessing,
  onHome,
}: Props) {
  const isAr = language === "ar";
  const isDoc = screen === "document";
  const [mode, setMode] = useState<"choice" | "camera" | "upload">("choice");
  const [preview, setPreview] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setError(
        isAr
          ? "تعذر الوصول إلى الكاميرا"
          : "Could not access camera"
      );
      setMode("choice");
    }
  }, [stopCamera, setError, isAr]);

  useEffect(() => {
    if (mode === "camera") {
      void startCamera();
      return () => stopCamera();
    }
  }, [mode, startCamera, stopCamera]);

  const processImage = async (blob: Blob) => {
    pauseListening();
    setProcessing();
    setError("");
    try {
      if (isDoc) {
        const text = await runOcr(blob);
        setOcrText(text);
        if (text) await Tts.speak(text, language);
        else {
          await Tts.speak(
            isAr ? "لم يتم العثور على نص." : "No text found.",
            language
          );
        }
      } else {
        await Tts.speak(
          isAr
            ? "تم اكتشاف إشارة."
            : "Sign detected.",
          language
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Processing failed");
    }
    await resumeListening();
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      setPreview(URL.createObjectURL(blob));
      void processImage(blob);
    }, "image/jpeg", 0.92);
  };

  const onFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    void processImage(file);
    e.target.value = "";
  };

  const title = isDoc
    ? isAr
      ? "قارئ المستندات"
      : "Document reader"
    : isAr
      ? "إشارات الطريق"
      : "Road signs";

  return (
    <div className="shell" dir={isAr ? "rtl" : "ltr"}>
      <div className="top-bar">
        <button 
          type="button" 
          className="btn btn-ghost" 
          onClick={() => (mode === "choice" ? onHome : setMode("choice"))}
        >
          <ArrowLeft size={18} />
          {isAr ? "رجوع" : "Back"}
        </button>
        <h2>{title}</h2>
        <span style={{ width: 72 }} />
      </div>

      <StatusHero mode={statusMode} label={status} />

      {error && <Alert variant="warn">{error}</Alert>}

      {mode === "choice" && (
        <div className="capture-panel">
          <p style={{ textAlign: "center", marginBottom: "2rem" }}>
            {isAr ? "اختر طريقة" : "Choose method"}
          </p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setMode("camera")}
            >
              <Camera size={18} />
              {isAr ? "الكاميرا" : "Camera"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setMode("upload")}
            >
              <Upload size={18} />
              {isAr ? "الرفع" : "Upload"}
            </button>
          </div>
        </div>
      )}

      {mode === "camera" && (
        <div className="capture-panel">
          <div className="viewfinder">
            <video ref={videoRef} playsInline muted />
            <span className="viewfinder-corner tl" />
            <span className="viewfinder-corner tr" />
            <span className="viewfinder-corner bl" />
            <span className="viewfinder-corner br" />
          </div>

          {preview && (
            <img src={preview} alt="" className="preview-thumb" />
          )}

          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={captureFromCamera}
            >
              <Camera size={18} />
              {isAr ? "التقاط" : "Capture"}
            </button>
          </div>
        </div>
      )}

      {mode === "upload" && (
        <div className="capture-panel">
          {preview && (
            <img src={preview} alt="" className="preview-thumb" style={{ maxHeight: "300px", margin: "0 auto 1rem" }} />
          )}

          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={18} />
              {isAr ? "اختر صورة" : "Choose image"}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={onFilePicked}
          />
        </div>
      )}

      {ocrText && isDoc && (
        <div className="ocr-result">
          <h4>
            <ScanText size={16} />
            {isAr ? "النص المكتشف" : "Detected text"}
          </h4>
          <p>{ocrText}</p>
        </div>
      )}

      {!isDoc && preview && (
        <p className="footer-note">
          <Signpost size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
          {isAr ? "تم فحص الصورة" : "Image processed"}
        </p>
      )}
    </div>
  );
}
