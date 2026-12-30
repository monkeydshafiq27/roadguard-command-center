import { Panel } from "@/components/dashboard/panel";
import { useApiRoot, useHealth, useStats } from "@/hooks/use-roadguard";
import { ENDPOINTS, type EndpointKey } from "@/lib/api-config";
import { cn } from "@/lib/utils";

const LABELS: Record<EndpointKey, string> = {
  health: "Health check",
  stats: "Dashboard statistics",
  root: "API root",
  incidents: "Incidents",
  traffic: "Traffic history",
  videoFeed: "Video stream",
};

type RowState = "loading" | "ok" | "error" | "soon";

const STATE_LABEL: Record<RowState, string> = {
  loading: "Checking",
  ok: "Responding",
  error: "No response",
  soon: "Coming soon",
};

const STATE_TONE: Record<RowState, string> = {
  loading: "text-muted-foreground",
  ok: "text-success",
  error: "text-destructive",
  soon: "text-muted-foreground",
};

function stateOf(query: { isPending: boolean; isError: boolean }): RowState {
  if (query.isPending) return "loading";
  return query.isError ? "error" : "ok";
}

export function EndpointStatus({ className }: { className?: string }) {
  const health = useHealth();
  const stats = useStats();
  const root = useApiRoot();
  const live: Partial<Record<EndpointKey, RowState>> = {
    health: stateOf(health),
    stats: stateOf(stats),
    root: stateOf(root),
  };

  return (
    <Panel eyebrow="Backend" title="Data sources" bodyClassName="p-0" {...(className ? { className } : {})}>
      <ul className="divide-y">
        {(Object.keys(ENDPOINTS) as EndpointKey[]).map((key) => {
          const path = ENDPOINTS[key];
          const state: RowState = path ? (live[key] ?? "loading") : "soon";
          return (
            <li key={key} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm">{LABELS[key]}</p>
                <p className="truncate font-mono text-xs text-muted-foreground">{path ?? "not implemented"}</p>
              </div>
              <span className={cn("label-caps flex shrink-0 items-center gap-1.5", STATE_TONE[state])}>
                <span
                  className={cn("size-1.5 rounded-full bg-current", state === "loading" && "animate-pulse")}
                  aria-hidden
                />
                {STATE_LABEL[state]}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
