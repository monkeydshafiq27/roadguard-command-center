import { skipToken, useQuery } from "@tanstack/react-query";

import { ApiError, fetchJson, normalizeIncidents, normalizeStats, normalizeTraffic } from "@/lib/api";
import { ENDPOINTS, useApiBaseUrl } from "@/lib/api-config";
import { recordStatsSample } from "@/lib/session-history";

// The backend runs on the operator's machine, so every read happens in the browser.
const shared = { retry: false, refetchOnWindowFocus: true } as const;

export type ConnectionState = "checking" | "online" | "degraded" | "offline";

export function useHealth() {
  const baseUrl = useApiBaseUrl();
  const path = ENDPOINTS.health;
  return useQuery({
    queryKey: ["roadguard", baseUrl, "health", path],
    queryFn: path
      ? async () => {
          const started = performance.now();
          await fetchJson(baseUrl, path).catch((error: unknown) => {
            // A non-JSON 200 still proves the server answered.
            if (error instanceof ApiError && error.kind === "invalid") return null;
            throw error;
          });
          return { latencyMs: Math.round(performance.now() - started) };
        }
      : skipToken,
    refetchInterval: 5000,
    ...shared,
  });
}

export function useConnection(): { state: ConnectionState; detail: string; latencyMs: number | null } {
  const baseUrl = useApiBaseUrl();
  const health = useHealth();
  if (health.isPending) {
    return { state: "checking", detail: `Contacting ${baseUrl}`, latencyMs: null };
  }
  if (health.isError) {
    const error = health.error;
    if (error instanceof ApiError && error.kind === "http") {
      return { state: "degraded", detail: `Server answered, but ${error.message}`, latencyMs: null };
    }
    return { state: "offline", detail: error.message, latencyMs: null };
  }
  return { state: "online", detail: `Connected to ${baseUrl}`, latencyMs: health.data.latencyMs };
}

export function useStats() {
  const baseUrl = useApiBaseUrl();
  const path = ENDPOINTS.stats;
  return useQuery({
    queryKey: ["roadguard", baseUrl, "stats", path],
    queryFn: path
      ? async () => {
          const stats = normalizeStats(await fetchJson(baseUrl, path));
          recordStatsSample(baseUrl, stats);
          return stats;
        }
      : skipToken,
    refetchInterval: 5000,
    ...shared,
  });
}

export function useApiRoot() {
  const baseUrl = useApiBaseUrl();
  const path = ENDPOINTS.root;
  return useQuery({
    queryKey: ["roadguard", baseUrl, "root", path],
    queryFn: path ? () => fetchJson(baseUrl, path) : skipToken,
    refetchInterval: 10000,
    ...shared,
  });
}

export function useIncidents() {
  const baseUrl = useApiBaseUrl();
  const path = ENDPOINTS.incidents;
  return useQuery({
    queryKey: ["roadguard", baseUrl, "incidents", path],
    queryFn: path ? async () => normalizeIncidents(await fetchJson(baseUrl, path)) : skipToken,
    refetchInterval: 10000,
    ...shared,
  });
}

export function useTraffic() {
  const baseUrl = useApiBaseUrl();
  const path = ENDPOINTS.traffic;
  return useQuery({
    queryKey: ["roadguard", baseUrl, "traffic", path],
    queryFn: path ? async () => normalizeTraffic(await fetchJson(baseUrl, path)) : skipToken,
    refetchInterval: 15000,
    ...shared,
  });
}
