import { useEffect, useState } from "react";

import { ConnectionBadge } from "@/components/dashboard/connection-badge";
import { SidebarTrigger } from "@/components/ui/sidebar";

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!now) return null;
  return (
    <time className="hidden font-mono text-xs text-muted-foreground tabular-nums md:block">
      {now.toLocaleDateString([], { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
      {" · "}
      {now.toLocaleTimeString([], { hour12: false })}
    </time>
  );
}

export function TopBar() {
  return (
    <header data-testid="top-bar" className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur">
      <SidebarTrigger />
      <p className="label-caps hidden text-muted-foreground sm:block">Smart city command center</p>
      <div className="ml-auto flex items-center gap-4">
        <Clock />
        <ConnectionBadge />
      </div>
    </header>
  );
}
