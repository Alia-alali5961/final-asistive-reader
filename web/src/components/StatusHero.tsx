import { Loader2, Mic, Volume2 } from "lucide-react";

type Mode = "loading" | "speaking" | "listening" | "processing" | "idle";

type Props = {
  mode: Mode;
  label: string;
  sub?: string;
};

export function StatusHero({ mode, label, sub }: Props) {
  const listening = mode === "listening";
  const speaking = mode === "speaking" || mode === "loading";

  const Icon =
    mode === "loading" || mode === "processing"
      ? Loader2
      : speaking
        ? Volume2
        : Mic;

  return (
    <section
      className={`status-hero${listening ? " listening" : ""}${speaking ? " speaking" : ""}`}
      aria-live="polite"
    >
      <div className={`status-orb-wrap${listening ? " listening" : ""}`}>
        {listening && (
          <>
            <span className="orb-ring" />
            <span className="orb-ring" />
            <span className="orb-ring" />
          </>
        )}
        <div className="status-orb">
          <Icon
            size={30}
            strokeWidth={2}
            className={mode === "loading" || mode === "processing" ? "spin" : ""}
          />
        </div>
      </div>
      <p className="status-label">{label}</p>
      {sub && <p className="status-sub">{sub}</p>}
    </section>
  );
}
