import { describe, expect, it } from "vitest";

import { ApiError, normalizeIncidents, normalizeStats, normalizeTraffic } from "@/lib/api";

describe("backend data is never invented", () => {
  it("leaves counts the backend did not send as null instead of 0", () => {
    expect(normalizeStats({ vehicles_detected: 12 })).toEqual({
      vehicles: 12,
      pedestrians: null,
      activeIncidents: null,
      highRiskAlerts: null,
      systemStatus: null,
    });
  });

  it("reads the five fields the backend documents", () => {
    expect(
      normalizeStats({
        vehicles_detected: 3,
        pedestrians_detected: 0,
        active_incidents: 1,
        high_risk_alerts: 2,
        system_status: "operational",
      }),
    ).toEqual({
      vehicles: 3,
      pedestrians: 0,
      activeIncidents: 1,
      highRiskAlerts: 2,
      systemStatus: "operational",
    });
  });

  it("rejects a stats response that is not an object", () => {
    expect(() => normalizeStats("ok")).toThrow(ApiError);
  });

  it("keeps missing incident fields empty and unknown severities unknown", () => {
    const [incident] = normalizeIncidents({ incidents: [{ id: 7, severity: "HIGH" }, { id: 8 }] });
    expect(incident).toMatchObject({ id: "7", severity: "high", type: null, location: null });
    expect(normalizeIncidents([{ id: 8 }])[0]?.severity).toBe("unknown");
  });

  it("returns no traffic points for an empty history", () => {
    expect(normalizeTraffic({ data: [] })).toEqual([]);
    expect(() => normalizeTraffic({ message: "none" })).toThrow(ApiError);
  });
});
