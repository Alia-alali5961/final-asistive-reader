import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useVoiceAssistant } from "@/context/VoiceAssistantContext";
import * as Tts from "@/services/elevenLabsTts";

/**
 * Road sign detection — replace `detectSign` with your existing model logic.
 */
async function detectSign(_imageUri: string): Promise<string> {
  return "Stop sign ahead";
}

export default function RoadSignsScreen() {
  const router = useRouter();
  const { language, pauseListening, resumeListening } = useVoiceAssistant();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    pauseListening();
    return () => {
      resumeListening();
    };
  }, [pauseListening, resumeListening]);

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, [permission, requestPermission]);

  const scan = async () => {
    if (!cameraRef.current || processing) return;
    setProcessing(true);
    setResult(null);

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (!photo?.uri) throw new Error("Capture failed");

      const sign = await detectSign(photo.uri);
      setResult(sign);
      await Tts.speak(sign, language);
    } catch {
      const msg =
        language === "ar"
          ? "تعذر اكتشاف الإشارة."
          : "Could not detect sign.";
      await Tts.speak(msg, language);
    } finally {
      setProcessing(false);
      await resumeListening();
    }
  };

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Camera permission required</Text>
        <Pressable style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnLabel}>Allow camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />
      {processing && (
        <View style={styles.overlay}>
          <ActivityIndicator color="#e94560" size="large" />
        </View>
      )}
      {result && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{result}</Text>
        </View>
      )}
      <Pressable
        style={styles.btn}
        onPress={scan}
        disabled={processing}
      >
        <Text style={styles.btnLabel}>
          {language === "ar" ? "مسح الإشارة" : "Scan sign"}
        </Text>
      </Pressable>
      <Pressable style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backLabel}>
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
  },
  text: { color: "#eee", marginBottom: 12 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  banner: {
    position: "absolute",
    bottom: 100,
    left: 16,
    right: 16,
    backgroundColor: "#1a1a2e",
    padding: 12,
    borderRadius: 8,
  },
  bannerText: { color: "#eee", fontSize: 16 },
  btn: {
    position: "absolute",
    bottom: 48,
    alignSelf: "center",
    backgroundColor: "#e94560",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 8,
  },
  btnLabel: { color: "#fff", fontWeight: "600" },
  back: { position: "absolute", top: 48, left: 16 },
  backLabel: { color: "#fff" },
});
