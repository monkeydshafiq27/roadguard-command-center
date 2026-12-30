/**
 * Reads from the ROADGUARD AI backend and maps its JSON to the shapes the dashboard draws.
 * Nothing here invents values: a field the backend does not send stays null.
 */

export type ApiErrorKind = "network" | "timeout" | "http" | "invalid";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;

  constructor(kind: ApiErrorKind, message: string, status: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
  }
}

export function describeError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Unknown error";
}

const REQUEST_TIMEOUT_MS = 6000;

export async function fetchJson(baseUrl: string, path: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("timeout", `No response from ${baseUrl} after ${REQUEST_TIMEOUT_MS / 1000}s`);
    }
    throw new ApiError(
      "network",
      `Cannot reach ${baseUrl}. Check that the server is running and allows this origin (CORS).`,
    );
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    throw new ApiError("http", `${path} responded with HTTP ${response.status}`, response.status);
  }
  try {
    return (await response.json()) as unknown;
  } catch {
    throw new ApiError("invalid", `${path} did not return JSON`);
  }
}

type Rec = Record<string, unknown>;

function isRec(value: unknown): value is Rec {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function pickNumber(source: Rec, keys: readonly string[]): number | null {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
}

function pickString(source: Rec, keys: readonly string[]): string | null {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim() !== "") return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return null;
}

function pickList(payload: unknown, keys: readonly string[]): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  if (!isRec(payload)) return null;
  for (const key of keys) {
    const value = payload[key];
    if (Array.isArray(value)) return value;
  }
  return null;
}

export type Stats = {
  vehicles: number | null;
  pedestrians: number | null;
  activeIncidents: number | null;
  highRiskAlerts: number | null;
  systemStatus: string | null;
};

export function normalizeStats(payload: unknown): Stats {
  if (!isRec(payload)) throw new ApiError("invalid", "Stats response is not an object");
  const inner = payload["data"];
  const source = isRec(inner) ? inner : payload;
  return {
    vehicles: pickNumber(source, ["vehicles_detected", "vehiclesDetected", "vehicles", "vehicle_count"]),
    pedestrians: pickNumber(source, [
      "pedestrians_detected",
      "pedestriansDetected",
      "pedestrians",
      "pedestrian_count",
    ]),
    activeIncidents: pickNumber(source, ["active_incidents", "activeIncidents", "incidents"]),
    highRiskAlerts: pickNumber(source, ["high_risk_alerts", "highRiskAlerts", "high_risk", "alerts"]),
    systemStatus: pickString(source, ["system_status", "systemStatus", "status"]),
  };
}

export const SEVERITIES = ["critical", "high", "medium", "low", "unknown"] as const;
export type Severity = (typeof SEVERITIES)[number];

export type Incident = {
  id: string;
  type: string | null;
  location: string | null;
  severity: Severity;
  status: string | null;
  timestamp: string | null;
  description: string | null;
};

function toSeverity(raw: string | null): Severity {
  const value = raw?.toLowerCase() ?? "";
  if (value === "critical" || value === "severe") return "critical";
  if (value === "high") return "high";
  if (value === "medium" || value === "moderate") return "medium";
  if (value === "low" || value === "minor") return "low";
  return "unknown";
}

export function normalizeIncidents(payload: unknown): Incident[] {
  const rows = pickList(payload, ["incidents", "data", "items", "results"]);
  if (!rows) throw new ApiError("invalid", "Incidents response is not a list");
  return rows.filter(isRec).map((row, index) => ({
    id: pickString(row, ["id", "incident_id", "incidentId", "uuid"]) ?? `row-${index + 1}`,
    type: pickString(row, ["type", "incident_type", "category", "label"]),
    location: pickString(row, ["location", "camera", "camera_id", "zone", "road"]),
    severity: toSeverity(pickString(row, ["severity", "risk_level", "riskLevel", "risk", "priority"])),
    status: pickString(row, ["status", "state"]),
    timestamp: pickString(row, ["timestamp", "detected_at", "created_at", "createdAt", "time"]),
    description: pickString(row, ["description", "details", "message"]),
  }));
}

export type TrafficPoint = {
  label: string;
  vehicles: number | null;
  pedestrians: number | null;
};

export function formatTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(/^\d+$/.test(value) ? Number(value) * (value.length <= 10 ? 1000 : 1) : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(/^\d+$/.test(value) ? Number(value) * (value.length <= 10 ? 1000 : 1) : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function normalizeTraffic(payload: unknown): TrafficPoint[] {
  const rows = pickList(payload, ["data", "points", "series", "traffic", "history"]);
  if (!rows) throw new ApiError("invalid", "Traffic response is not a list");
  return rows.filter(isRec).map((row, index) => ({
    label: formatTime(pickString(row, ["timestamp", "time", "hour", "label", "bucket"]) ?? String(index + 1)),
    vehicles: pickNumber(row, ["vehicles", "vehicles_detected", "vehicle_count", "vehicleCount"]),
    pedestrians: pickNumber(row, [
      "pedestrians",
      "pedestrians_detected",
      "pedestrian_count",
      "pedestrianCount",
    ]),
  }));
}
