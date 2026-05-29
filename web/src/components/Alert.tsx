import { AlertCircle, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  variant: "warn" | "error";
  children: ReactNode;
};

export function Alert({ variant, children }: Props) {
  const Icon = variant === "error" ? AlertCircle : AlertTriangle;
  return (
    <div className={`alert alert-${variant}`} role="alert">
      <Icon size={18} strokeWidth={2.25} />
      <span>{children}</span>
    </div>
  );
}
