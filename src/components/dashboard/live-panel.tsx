import { Loader2, RefreshCw, Video, VideoOff } from "lucide-react";
import { useState } from "react";

import { ConnectionBadge } from "@/components/dashboard/connection-badge";
import { ComingSoon, Panel, PanelMessage } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { useConnection, useHealth, useStats } from "@/hooks/use-roadguard";
import { ENDPOINTS, useApiBaseUrl } from "@/lib/api-config";
import { cn } from "@/lib/utils";

function Corners() {
  const base = "pointer-events-none absolute size-5 border-primary/60";
  return (
    <>
      <span className={cn(base, "top-3 left-3 border-t-2 border-l-2")} />
      <span className={cn(base, "top-3 right-3 border-t-2 border-r-2")} />
      <span className={cn(base, "bottom-3 left-3 border-b-2 border-l-2")} />
      <span className={cn(base, "right-3 bottom-3 border-r-2 border-b-2")} />
    </>
  );
}

function Stream({ url }: { url: string }) {
  const [status, setStatus] = useState<"loading" | "playing" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);

  if (status === "failed") {
    return (
      <PanelMessage
        icon={VideoOff}
        tone="destructive"
        title="Stream unavailable"
        detail={`The backend is online but ${url} did not return a video stream.`}
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setAttempt((n) => n + 1);
              setStatus("loading");
            }}
          >
            <RefreshCw /> Retry stream
          </Button>
        }
      />
    );
  }
  return (
    <>
      <img
        key={attempt}
        src={url}
        alt="Live camera stream from the ROADGUARD AI backend"
        className={cn("absolute inset-0 size-full object-contain", status !== "playing" && "opacity-0")}
        onLoad={() => setStatus("playing")}
        onError={() => setStatus("failed")}
      />
      {status === "loading" && <PanelMessage icon={Loader2} spin title="Requesting stream…" detail={url} />}
    </>
  );
}

export function LivePanel({ className }: { className?: string }) {
  const baseUrl = useApiBaseUrl();
  const connection = useConnection();
  const health = useHealth();
  const stats = useStats();
  const feedPath = ENDPOINTS.videoFeed;
  const systemStatus = stats.data?.systemStatus ?? null;

  let body;
  if (!feedPath) {
    body = <ComingSoon icon={Video} feature="Live camera feed" />;
  } else if (connection.state === "checking") {
    body = <PanelMessage icon={Loader2} spin title="Connecting to backend…" detail={connection.detail} />;
  } else if (connection.state !== "online") {
    body = (
      <PanelMessage
        icon={VideoOff}
        tone="destructive"
        title="No live feed"
        detail={connection.detail}
        action={
          <Button variant="outline" size="sm" onClick={() => void health.refetch()}>
            <RefreshCw /> Retry connection
          </Button>
        }
      />
    );
  } else {
    body = <Stream url={`${baseUrl}${feedPath}`} />;
  }

  return (
    <Panel
      eyebrow="Camera feed"
      title="Live traffic monitoring"
      action={<ConnectionBadge />}
      {...(className ? { className } : {})}
      bodyClassName="p-0"
    >
      <div className="panel-grid relative flex aspect-video min-h-72 w-full flex-1 items-center justify-center overflow-hidden bg-surface">
        <Corners />
        {body}
      </div>
      <dl className="grid grid-cols-2 divide-x border-t text-sm lg:grid-cols-3">
        <div className="px-4 py-3">
          <dt className="label-caps text-muted-foreground">System status</dt>
          <dd className="mt-1 truncate font-mono" data-testid="system-status">
            {stats.isPending ? "Loading…" : (systemStatus ?? "Not reported")}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="label-caps text-muted-foreground">Video source</dt>
          <dd className="mt-1 truncate font-mono">{feedPath ?? "Not implemented"}</dd>
        </div>
        <div className="col-span-2 border-t px-4 py-3 lg:col-span-1 lg:border-t-0">
          <dt className="label-caps text-muted-foreground">Detection overlay</dt>
          <dd className="mt-1 truncate font-mono">Waiting for video source</dd>
        </div>
      </dl>
    </Panel>
  );
}
