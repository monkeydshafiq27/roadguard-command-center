import { createFileRoute } from "@tanstack/react-router";

import { LivePanel } from "@/components/dashboard/live-panel";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCards } from "@/components/dashboard/stat-cards";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Monitoring — ROADGUARD AI" },
      { name: "description", content: "Live traffic camera monitoring with detection counts from the ROADGUARD AI backend." },
      { property: "og:title", content: "Live Monitoring — ROADGUARD AI" },
      { property: "og:description", content: "Live traffic camera monitoring with detection counts from the ROADGUARD AI backend." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LivePage,
});

function LivePage() {
  return (
    <>
      <PageHeader title="Live monitoring" description="Camera feed and the latest detection counts." />
      <LivePanel />
      <StatCards />
    </>
  );
}
