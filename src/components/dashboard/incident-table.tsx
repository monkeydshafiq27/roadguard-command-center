import { Loader2, SearchX, TriangleAlert, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

import { ComingSoon, Panel, PanelMessage } from "@/components/dashboard/panel";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useIncidents } from "@/hooks/use-roadguard";
import { describeError, formatDateTime, type Incident, type Severity } from "@/lib/api";
import { ENDPOINTS } from "@/lib/api-config";
import { cn } from "@/lib/utils";

const SEVERITY_TONE: Record<Severity, string> = {
  critical: "border-destructive/40 bg-destructive/10 text-destructive",
  high: "border-warning/40 bg-warning/10 text-warning",
  medium: "border-primary/40 bg-primary/10 text-primary",
  low: "border-info/40 bg-info/10 text-info",
  unknown: "border-border text-muted-foreground",
};

const COLUMNS = ["ID", "Type", "Location", "Severity", "Status", "Detected"];

export function filterIncidents(incidents: Incident[], query: string, severity: string): Incident[] {
  const needle = query.trim().toLowerCase();
  return incidents.filter((incident) => {
    if (severity !== "all" && incident.severity !== severity) return false;
    if (!needle) return true;
    return [incident.id, incident.type, incident.location, incident.status, incident.description].some(
      (field) => field?.toLowerCase().includes(needle),
    );
  });
}

export function IncidentTable({
  limit,
  query = "",
  severity = "all",
  action,
  className,
}: {
  limit?: number;
  query?: string;
  severity?: string;
  action?: ReactNode;
  className?: string;
}) {
  const incidents = useIncidents();
  const available = ENDPOINTS.incidents !== null;
  const filtered = incidents.data ? filterIncidents(incidents.data, query, severity) : [];
  const rows = limit ? filtered.slice(0, limit) : filtered;

  let message: ReactNode = null;
  if (!available) message = <ComingSoon icon={TriangleAlert} feature="Incident management" />;
  else if (incidents.isPending) message = <PanelMessage icon={Loader2} spin title="Loading incidents…" />;
  else if (incidents.isError)
    message = (
      <PanelMessage
        icon={WifiOff}
        tone="destructive"
        title="Incidents unavailable"
        detail={describeError(incidents.error)}
      />
    );
  else if (incidents.data.length === 0)
    message = <PanelMessage icon={TriangleAlert} title="No incidents reported" />;
  else if (rows.length === 0) message = <PanelMessage icon={SearchX} title="No incidents match these filters" />;

  return (
    <Panel
      eyebrow={available && incidents.data ? `${filtered.length} of ${incidents.data.length}` : "Incidents"}
      title="Incident management"
      action={action}
      bodyClassName="p-0"
      {...(className ? { className } : {})}
    >
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((column) => (
              <TableHead key={column} className="label-caps h-10 text-muted-foreground">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {message ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={COLUMNS.length} className="p-0">
                {message}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((incident) => (
              <TableRow key={incident.id}>
                <TableCell className="font-mono text-xs">{incident.id}</TableCell>
                <TableCell className="font-medium">{incident.type ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">{incident.location ?? "—"}</TableCell>
                <TableCell>
                  <span
                    className={cn(
                      "label-caps rounded-full border px-2 py-0.5",
                      SEVERITY_TONE[incident.severity],
                    )}
                  >
                    {incident.severity}
                  </span>
                </TableCell>
                <TableCell>{incident.status ?? "—"}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {formatDateTime(incident.timestamp)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Panel>
  );
}
