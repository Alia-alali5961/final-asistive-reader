import { StyleSheet, Text, View } from "react-native";
import { useVoiceAssistant } from "@/context/VoiceAssistantContext";

export default function HomeScreen() {
  const { language, isListening, welcomeDone, statusMessage } =
    useVoiceAssistant();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Assistive Reader</Text>
      {statusMessage ? (
        <Text style={styles.warning}>{statusMessage}</Text>
      ) : null}
      <Text style={styles.subtitle}>
        {welcomeDone
          ? isListening
            ? language === "ar"
              ? "أستمع… تحدث الآن"
              : "Listening… speak now"
            : language === "ar"
              ? "جاري المعالجة…"
              : "Processing…"
          : language === "ar"
            ? "جاري تشغيل الترحيب…"
            : "Playing welcome…"}
      </Text>
      <Text style={styles.hint}>
        {language === "ar"
          ? "قل: عربي · انجليزي · مستند · إشارات"
          : 'Say: English · عربي · "مستند" · "إشارات"'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#16213e",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  warning: {
    color: "#ffb347",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#e94560",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 20,
    color: "#eee",
    textAlign: "center",
    marginBottom: 12,
  },
  hint: {
    fontSize: 14,
    color: "#a0a0b0",
    textAlign: "center",
    lineHeight: 22,
  },
});
