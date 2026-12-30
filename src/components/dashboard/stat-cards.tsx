import { Car, Footprints, ShieldAlert, TriangleAlert, type LucideIcon } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useStats } from "@/hooks/use-roadguard";
import type { Stats } from "@/lib/api";
import { cn } from "@/lib/utils";

type NumericKey = Exclude<keyof Stats, "systemStatus">;

const CARDS: { key: NumericKey; label: string; icon: LucideIcon; tone: string }[] = [
  { key: "vehicles", label: "Vehicles detected", icon: Car, tone: "text-primary bg-primary/10" },
  { key: "pedestrians", label: "Pedestrians detected", icon: Footprints, tone: "text-info bg-info/10" },
  { key: "activeIncidents", label: "Active incidents", icon: TriangleAlert, tone: "text-warning bg-warning/10" },
  {
    key: "highRiskAlerts",
    label: "High-risk alerts",
    icon: ShieldAlert,
    tone: "text-destructive bg-destructive/10",
  },
];

export function StatCards() {
  const stats = useStats();
  const updated = stats.dataUpdatedAt
    ? new Date(stats.dataUpdatedAt).toLocaleTimeString([], { hour12: false })
    : null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {CARDS.map(({ key, label, icon: Icon, tone }) => {
        const value = stats.data?.[key] ?? null;
        let note: string;
        if (stats.isPending) note = "Loading from backend…";
        else if (stats.isError) note = stats.data ? `Stale · last read ${updated}` : "No data · backend unreachable";
        else if (value === null) note = "Not reported by backend";
        else note = `Live · updated ${updated}`;

        return (
          <article key={key} data-testid={`stat-${key}`} className="rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="label-caps text-muted-foreground">{label}</p>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-md", tone)}>
                <Icon className="size-4" aria-hidden />
              </span>
            </div>
            <div className="mt-3 flex h-11 items-end">
              {stats.isPending ? (
                <Skeleton className="h-9 w-24" />
              ) : (
                <p className="font-mono text-4xl leading-none font-medium tabular-nums">
                  {value === null ? "—" : value.toLocaleString()}
                </p>
              )}
            </div>
            <p
              className={cn(
                "mt-3 truncate text-xs",
                stats.isError ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {note}
            </p>
          </article>
        );
      })}
    </div>
  );
}
