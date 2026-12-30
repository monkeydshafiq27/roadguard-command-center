import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/dashboard/page-header";
import {
  IncidentSeverityChart,
  SessionTrendChart,
  SnapshotChart,
  TrafficHistoryChart,
} from "@/components/dashboard/traffic-charts";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Traffic Analytics — ROADGUARD AI" },
      { name: "description", content: "Traffic analytics charts for vehicle and pedestrian detections and incident severity." },
      { property: "og:title", content: "Traffic Analytics — ROADGUARD AI" },
      { property: "og:description", content: "Traffic analytics charts for vehicle and pedestrian detections and incident severity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  return (
    <>
      <PageHeader
        title="Traffic analytics"
        description="Charts are drawn only from values the backend has reported."
      />
      <div className="grid gap-4 xl:grid-cols-3">
        <SessionTrendChart className="xl:col-span-2" />
        <SnapshotChart />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <TrafficHistoryChart />
        <IncidentSeverityChart />
      </div>
    </>
  );
}
