import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { EndpointStatus } from "@/components/dashboard/endpoint-status";
import { IncidentTable } from "@/components/dashboard/incident-table";
import { LivePanel } from "@/components/dashboard/live-panel";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCards } from "@/components/dashboard/stat-cards";
import { SessionTrendChart, SnapshotChart, TrafficHistoryChart } from "@/components/dashboard/traffic-charts";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — ROADGUARD AI" },
      { name: "description", content: "Live overview of vehicle and pedestrian detections, active incidents and high-risk alerts across the city." },
      { property: "og:title", content: "Overview — ROADGUARD AI" },
      { property: "og:description", content: "Live overview of vehicle and pedestrian detections, active incidents and high-risk alerts across the city." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

function Overview() {
  return (
    <>
      <PageHeader
        title="Operations overview"
        description="Detections, incidents and risk alerts reported by the ROADGUARD AI backend."
      />
      <StatCards />
      <div className="grid gap-4 xl:grid-cols-3">
        <LivePanel className="xl:col-span-2" />
        <div className="grid content-start gap-4">
          <SnapshotChart />
          <EndpointStatus />
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <SessionTrendChart />
        <TrafficHistoryChart />
      </div>
      <IncidentTable
        limit={6}
        action={
          <Button asChild variant="ghost" size="sm">
            <Link to="/incidents">
              View all <ArrowRight />
            </Link>
          </Button>
        }
      />
    </>
  );
}
