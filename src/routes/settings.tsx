import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ConnectionBadge } from "@/components/dashboard/connection-badge";
import { EndpointStatus } from "@/components/dashboard/endpoint-status";
import { PageHeader } from "@/components/dashboard/page-header";
import { Panel } from "@/components/dashboard/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApiRoot, useConnection, useHealth } from "@/hooks/use-roadguard";
import { API_BASE_URL, isValidBaseUrl, setApiBaseUrl, useApiBaseUrl } from "@/lib/api-config";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — ROADGUARD AI" },
      { name: "description", content: "Configure the ROADGUARD AI backend address and check which data sources are responding." },
      { property: "og:title", content: "Settings — ROADGUARD AI" },
      { property: "og:description", content: "Configure the ROADGUARD AI backend address and check which data sources are responding." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const baseUrl = useApiBaseUrl();
  const [draft, setDraft] = useState(baseUrl);
  const connection = useConnection();
  const health = useHealth();
  const root = useApiRoot();

  useEffect(() => setDraft(baseUrl), [baseUrl]);

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!isValidBaseUrl(draft)) {
      toast.error("Enter a full address such as http://127.0.0.1:8000");
      return;
    }
    setApiBaseUrl(draft);
    toast.success("Backend address saved for this browser");
  };

  return (
    <>
      <PageHeader title="Settings" description="Where the dashboard reads its data from." />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel eyebrow="Connection" title="Backend address" action={<ConnectionBadge />}>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="api-base-url">API base URL</Label>
              <Input
                id="api-base-url"
                className="font-mono"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                spellCheck={false}
              />
              <p className="text-xs text-muted-foreground">
                Default <span className="font-mono">{API_BASE_URL}</span>, set with VITE_API_BASE_URL. A
                change here is kept in this browser only.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">Save</Button>
              <Button type="button" variant="outline" onClick={() => setApiBaseUrl(null)}>
                Reset to default
              </Button>
              <Button type="button" variant="ghost" onClick={() => void health.refetch()}>
                <RefreshCw className={health.isFetching ? "animate-spin" : ""} /> Test connection
              </Button>
            </div>
          </form>
          <div className="mt-4 rounded-md border bg-surface p-3 text-sm" role="status">
            <p className="label-caps text-muted-foreground">Result</p>
            <p className="mt-1">{connection.detail}</p>
            {root.data !== undefined && (
              <pre className="mt-2 max-h-40 overflow-auto font-mono text-xs text-muted-foreground">
                {JSON.stringify(root.data, null, 2)}
              </pre>
            )}
          </div>
        </Panel>
        <EndpointStatus />
      </div>
    </>
  );
}
