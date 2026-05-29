import { useVoiceAssistant } from "./hooks/useVoiceAssistant";
import { HomePage } from "./pages/HomePage";
import { CapturePage } from "./pages/CapturePage";

export default function App() {
  const va = useVoiceAssistant();

  const goHome = () => {
    va.pauseListening();
    va.setScreen("home");
    va.setError("");
    void va.resumeListening();
  };

  if (va.screen === "document" || va.screen === "road-signs") {
    return (
      <CapturePage
        screen={va.screen}
        language={va.language}
        status={va.status}
        statusMode={va.statusMode}
        error={va.error}
        setError={va.setError}
        pauseListening={va.pauseListening}
        resumeListening={va.resumeListening}
        setProcessing={va.setProcessing}
        onHome={goHome}
      />
    );
  }

  return (
    <div dir={va.language === "ar" ? "rtl" : "ltr"}>
      <HomePage
        language={va.language}
        status={va.status}
        statusMode={va.statusMode}
        error={va.error}
        backendReady={va.backendReady}
        welcomeDone={va.welcomeDone}
        onStart={va.startApp}
        onOpenDocument={() => va.setScreen("document")}
        onOpenSigns={() => va.setScreen("road-signs")}
      />
    </div>
  );
}
