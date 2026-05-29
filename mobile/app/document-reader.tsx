import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useVoiceAssistant } from "@/context/VoiceAssistantContext";
import { runOcr } from "@/services/ocrApi";
import * as Tts from "@/services/elevenLabsTts";

export default function DocumentReaderScreen() {
  const router = useRouter();
  const { language, pauseListening, resumeListening } = useVoiceAssistant();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [processing, setProcessing] = useState(false);
  const [detectedText, setDetectedText] = useState<string | null>(null);
  const autoCaptureDone = useRef(false);

  useEffect(() => {
    pauseListening();
    return () => {
      resumeListening();
    };
  }, [pauseListening, resumeListening]);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const captureAndRead = async () => {
    if (!cameraRef.current || processing) return;
    setProcessing(true);
    setDetectedText(null);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: Platform.OS === "android",
      });

      if (!photo?.uri) throw new Error("No photo captured");

      const text = await runOcr(photo.uri);
      setDetectedText(text);

      if (text) {
        const lang = /[\u0600-\u06FF]/.test(text) ? "ar" : language;
        await Tts.speak(text, lang);
      } else {
        const msg =
          language === "ar"
            ? "لم يتم العثور على نص."
            : "No text detected.";
        await Tts.speak(msg, language);
      }
    } catch (e) {
      console.error(e);
      const msg =
        language === "ar"
          ? "حدث خطأ أثناء قراءة المستند."
          : "Error reading document.";
      await Tts.speak(msg, language);
    } finally {
      setProcessing(false);
      await resumeListening();
    }
  };

  // Auto-open camera flow: capture once when camera is ready
  useEffect(() => {
    if (permission?.granted && !autoCaptureDone.current && !processing) {
      autoCaptureDone.current = true;
      const timer = setTimeout(() => captureAndRead(), 1200);
      return () => clearTimeout(timer);
    }
  }, [permission?.granted]);

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#e94560" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>Camera permission required</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant permission</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />
      {processing && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#e94560" />
          <Text style={styles.overlayText}>
            {language === "ar" ? "جاري المعالجة…" : "Processing…"}
          </Text>
        </View>
      )}
      {detectedText ? (
        <View style={styles.resultBox}>
          <Text style={styles.resultLabel}>
            {language === "ar" ? "النص المكتشف:" : "Detected text:"}
          </Text>
          <Text style={styles.resultText}>{detectedText}</Text>
        </View>
      ) : null}
      <Pressable
        style={[styles.button, processing && styles.buttonDisabled]}
        onPress={captureAndRead}
        disabled={processing}
      >
        <Text style={styles.buttonText}>
          {language === "ar" ? "التقاط مرة أخرى" : "Capture again"}
        </Text>
      </Pressable>
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>
          {language === "ar" ? "رجوع" : "Back"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  message: { color: "#eee", marginBottom: 16, fontSize: 16 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  overlayText: { color: "#fff", marginTop: 12, fontSize: 16 },
  resultBox: {
    position: "absolute",
    bottom: 120,
    left: 16,
    right: 16,
    backgroundColor: "rgba(26,26,46,0.92)",
    padding: 12,
    borderRadius: 8,
    maxHeight: 140,
  },
  resultLabel: { color: "#e94560", fontWeight: "600", marginBottom: 4 },
  resultText: { color: "#eee", fontSize: 14 },
  button: {
    position: "absolute",
    bottom: 64,
    alignSelf: "center",
    backgroundColor: "#e94560",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: "#fff", fontWeight: "600" },
  backButton: {
    position: "absolute",
    top: 48,
    left: 16,
    padding: 8,
  },
  backText: { color: "#fff", fontSize: 16 },
});
