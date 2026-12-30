import { BarChart3, LineChart as LineChartIcon, Loader2, PieChart, WifiOff } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";

import { ComingSoon, Panel, PanelMessage } from "@/components/dashboard/panel";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useIncidents, useStats, useTraffic } from "@/hooks/use-roadguard";
import { describeError, SEVERITIES, type Severity } from "@/lib/api";
import { ENDPOINTS } from "@/lib/api-config";
import { useStatsHistory } from "@/lib/session-history";

const detectionConfig = {
  vehicles: { label: "Vehicles", color: "var(--chart-1)" },
  pedestrians: { label: "Pedestrians", color: "var(--chart-2)" },
} satisfies ChartConfig;

function DetectionAreaChart({ data }: { data: { label: string; vehicles: number | null; pedestrians: number | null }[] }) {
  return (
    <ChartContainer config={detectionConfig} className="aspect-auto h-64 w-full">
      <AreaChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={40} />
        <YAxis tickLine={false} axisLine={false} width={40} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Area
          dataKey="vehicles"
          type="monotone"
          stroke="var(--color-vehicles)"
          fill="var(--color-vehicles)"
          fillOpacity={0.15}
          strokeWidth={2}
          isAnimationActive={false}
        />
        <Area
          dataKey="pedestrians"
          type="monotone"
          stroke="var(--color-pedestrians)"
          fill="var(--color-pedestrians)"
          fillOpacity={0.15}
          strokeWidth={2}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}

/** Real readings collected while this page is open; the backend keeps no history yet. */
export function SessionTrendChart({ className }: { className?: string }) {
  const stats = useStats();
  const history = useStatsHistory();
  const data = history.map((sample) => ({
    label: new Date(sample.at).toLocaleTimeString([], { hour12: false }),
    vehicles: sample.vehicles,
    pedestrians: sample.pedestrians,
  }));

  let body;
  if (data.length > 0) body = <DetectionAreaChart data={data} />;
  else if (stats.isPending)
    body = <PanelMessage icon={Loader2} spin title="Waiting for the first reading…" />;
  else if (stats.isError)
    body = (
      <PanelMessage icon={WifiOff} tone="destructive" title="No readings" detail={describeError(stats.error)} />
    );
  else body = <PanelMessage icon={LineChartIcon} title="No readings yet" />;

  return (
    <Panel
      eyebrow={`This session · ${data.length} reading${data.length === 1 ? "" : "s"}`}
      title="Detection counts over time"
      {...(className ? { className } : {})}
    >
      {body}
      <p className="mt-3 text-xs text-muted-foreground">
        Plotted from the counts the backend reported since you opened this page. Readings are not stored.
      </p>
    </Panel>
  );
}

const snapshotConfig = {
  value: { label: "Count" },
} satisfies ChartConfig;

export function SnapshotChart({ className }: { className?: string }) {
  const stats = useStats();
  const rows = stats.data
    ? [
        { name: "Vehicles", value: stats.data.vehicles, fill: "var(--chart-1)" },
        { name: "Pedestrians", value: stats.data.pedestrians, fill: "var(--chart-2)" },
        { name: "Incidents", value: stats.data.activeIncidents, fill: "var(--chart-3)" },
        { name: "High risk", value: stats.data.highRiskAlerts, fill: "var(--chart-4)" },
      ].filter((row): row is { name: string; value: number; fill: string } => row.value !== null)
    : [];

  let body;
  if (stats.isPending) body = <PanelMessage icon={Loader2} spin title="Loading current counts…" />;
  else if (rows.length === 0 && stats.isError)
    body = (
      <PanelMessage icon={WifiOff} tone="destructive" title="No data" detail={describeError(stats.error)} />
    );
  else if (rows.length === 0) body = <PanelMessage icon={BarChart3} title="Backend reported no counts" />;
  else
    body = (
      <ChartContainer config={snapshotConfig} className="aspect-auto h-64 w-full">
        <BarChart data={rows} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} width={40} allowDecimals={false} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} isAnimationActive={false}>
            {rows.map((row) => (
              <Cell key={row.name} fill={row.fill} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    );

  return (
    <Panel eyebrow="Latest reading" title="Current snapshot" {...(className ? { className } : {})}>
      {body}
    </Panel>
  );
}

export function TrafficHistoryChart({ className }: { className?: string }) {
  const traffic = useTraffic();
  let body;
  if (!ENDPOINTS.traffic) body = <ComingSoon icon={LineChartIcon} feature="Historical traffic volume" />;
  else if (traffic.isPending) body = <PanelMessage icon={Loader2} spin title="Loading traffic history…" />;
  else if (traffic.isError)
    body = (
      <PanelMessage
        icon={WifiOff}
        tone="destructive"
        title="Traffic history unavailable"
        detail={describeError(traffic.error)}
      />
    );
  else if (traffic.data.length === 0)
    body = <PanelMessage icon={LineChartIcon} title="Backend returned no traffic history" />;
  else body = <DetectionAreaChart data={traffic.data} />;

  return (
    <Panel eyebrow="Historical" title="Traffic volume" {...(className ? { className } : {})}>
      {body}
    </Panel>
  );
}

const severityConfig = { count: { label: "Incidents" } } satisfies ChartConfig;
const SEVERITY_FILL: Record<Severity, string> = {
  critical: "var(--destructive)",
  high: "var(--warning)",
  medium: "var(--primary)",
  low: "var(--info)",
  unknown: "var(--muted-foreground)",
};

export function IncidentSeverityChart({ className }: { className?: string }) {
  const incidents = useIncidents();
  let body;
  if (!ENDPOINTS.incidents) body = <ComingSoon icon={PieChart} feature="Incident severity breakdown" />;
  else if (incidents.isPending) body = <PanelMessage icon={Loader2} spin title="Loading incidents…" />;
  else if (incidents.isError)
    body = (
      <PanelMessage
        icon={WifiOff}
        tone="destructive"
        title="Incidents unavailable"
        detail={describeError(incidents.error)}
      />
    );
  else if (incidents.data.length === 0) body = <PanelMessage icon={PieChart} title="No incidents reported" />;
  else {
    const rows = SEVERITIES.map((severity) => ({
      severity,
      count: incidents.data.filter((incident) => incident.severity === severity).length,
    })).filter((row) => row.count > 0);
    body = (
      <ChartContainer config={severityConfig} className="aspect-auto h-64 w-full">
        <BarChart data={rows} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="severity" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} width={40} allowDecimals={false} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
          <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={false}>
            {rows.map((row) => (
              <Cell key={row.severity} fill={SEVERITY_FILL[row.severity]} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    );
  }
  return (
    <Panel eyebrow="Incidents" title="By severity" {...(className ? { className } : {})}>
      {body}
    </Panel>
  );
}
