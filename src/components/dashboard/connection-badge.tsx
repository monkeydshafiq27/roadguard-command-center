import { Loader2 } from "lucide-react";

import { useConnection, type ConnectionState } from "@/hooks/use-roadguard";
import { cn } from "@/lib/utils";

const LABELS: Record<ConnectionState, string> = {
  checking: "Connecting…",
  online: "Backend online",
  degraded: "Backend responding with errors",
  offline: "Backend offline",
};

const TONES: Record<ConnectionState, string> = {
  checking: "border-border text-muted-foreground",
  online: "border-success/40 bg-success/10 text-success",
  degraded: "border-warning/40 bg-warning/10 text-warning",
  offline: "border-destructive/40 bg-destructive/10 text-destructive",
};

export function ConnectionBadge({ className }: { className?: string }) {
  const { state, detail, latencyMs } = useConnection();
  return (
    <span
      role="status"
      title={detail}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        TONES[state],
        className,
      )}
    >
      {state === "checking" ? (
        <Loader2 className="size-3 animate-spin" aria-hidden />
      ) : (
        <span className="size-1.5 rounded-full bg-current" aria-hidden />
      )}
      {LABELS[state]}
      {latencyMs !== null && <span className="font-mono opacity-70">{latencyMs} ms</span>}
    </span>
  );
}
