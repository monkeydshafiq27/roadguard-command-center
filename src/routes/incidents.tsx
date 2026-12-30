import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { IncidentTable } from "@/components/dashboard/incident-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SEVERITIES } from "@/lib/api";
import { ENDPOINTS } from "@/lib/api-config";

export const Route = createFileRoute("/incidents")({
  validateSearch: z.object({ q: z.string().optional(), severity: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Incidents — ROADGUARD AI" },
      { name: "description", content: "Incident management table for road incidents detected by ROADGUARD AI, with severity and status." },
      { property: "og:title", content: "Incidents — ROADGUARD AI" },
      { property: "og:description", content: "Incident management table for road incidents detected by ROADGUARD AI, with severity and status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IncidentsPage,
});

function IncidentsPage() {
  const { q = "", severity = "all" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const available = ENDPOINTS.incidents !== null;

  const update = (next: { q: string; severity: string }) =>
    void navigate({
      to: ".",
      replace: true,
      search: {
        ...(next.q ? { q: next.q } : {}),
        ...(next.severity !== "all" ? { severity: next.severity } : {}),
      },
    });

  return (
    <>
      <PageHeader
        title="Incidents"
        description="Road incidents reported by the backend, newest first as received."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Input
              aria-label="Search incidents"
              placeholder="Search incidents"
              className="w-56"
              value={q}
              disabled={!available}
              onChange={(event) => update({ q: event.target.value, severity })}
            />
            <Select
              value={severity}
              disabled={!available}
              onValueChange={(value) => update({ q, severity: value })}
            >
              <SelectTrigger aria-label="Severity" className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All severities</SelectItem>
                {SEVERITIES.map((level) => (
                  <SelectItem key={level} value={level} className="capitalize">
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />
      <IncidentTable query={q} severity={severity} />
    </>
  );
}
