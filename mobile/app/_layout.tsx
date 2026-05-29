import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, StyleSheet, Text, View } from "react-native";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { VoiceAssistantProvider } from "@/context/VoiceAssistantContext";

function WebFallback() {
  return (
    <View style={styles.web}>
      <Text style={styles.webTitle}>Assistive Reader</Text>
      <Text style={styles.webText}>
        This app runs on Android or iOS, not in the browser.
      </Text>
      <Text style={styles.webText}>
        In the terminal run: npx expo run:android
      </Text>
    </View>
  );
}

export default function RootLayout() {
  if (Platform.OS === "web") {
    return (
      <>
        <StatusBar style="light" />
        <WebFallback />
      </>
    );
  }

  return (
    <ErrorBoundary>
      <VoiceAssistantProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: "#1a1a2e" },
            headerTintColor: "#eee",
            contentStyle: { backgroundColor: "#16213e" },
          }}
        >
          <Stack.Screen name="index" options={{ title: "Assistive Reader" }} />
          <Stack.Screen
            name="document-reader"
            options={{ title: "Document Reader" }}
          />
          <Stack.Screen name="road-signs" options={{ title: "Road Signs" }} />
        </Stack>
      </VoiceAssistantProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  web: {
    flex: 1,
    backgroundColor: "#16213e",
    justifyContent: "center",
    padding: 24,
  },
  webTitle: {
    color: "#e94560",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  webText: { color: "#eee", fontSize: 16, lineHeight: 24, marginBottom: 8 },
});
