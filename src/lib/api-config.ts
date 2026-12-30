import { useSyncExternalStore } from "react";

/**
 * Backend configuration for ROADGUARD AI.
 *
 * API_BASE_URL comes from the VITE_API_BASE_URL build variable and falls back to the
 * local detection server. Operators can also override it at runtime from the Settings page;
 * that override is kept in this browser only.
 */
const fromEnv: unknown = import.meta.env["VITE_API_BASE_URL"];

export const API_BASE_URL =
  typeof fromEnv === "string" && fromEnv.trim() !== ""
    ? normalizeBaseUrl(fromEnv)
    : "http://127.0.0.1:8000";

export type EndpointKey = "health" | "stats" | "root" | "incidents" | "traffic" | "videoFeed";

/**
 * Every path the dashboard can read. null means the backend does not implement it yet:
 * the dashboard then shows a Coming Soon state and sends no request.
 * To switch a feature on, replace null with its path (for example "/api/incidents").
 */
export const ENDPOINTS: Record<EndpointKey, string | null> = {
  health: "/api/health",
  stats: "/api/dashboard/stats",
  root: "/",
  incidents: null,
  traffic: null,
  videoFeed: null,
};

export function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

export function isValidBaseUrl(value: string): boolean {
  try {
    const url = new URL(normalizeBaseUrl(value));
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const STORAGE_KEY = "roadguard.apiBaseUrl";
const listeners = new Set<() => void>();

function readOverride(): string {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored && isValidBaseUrl(stored) ? normalizeBaseUrl(stored) : API_BASE_URL;
  } catch {
    return API_BASE_URL;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Pass null to go back to the configured default. */
export function setApiBaseUrl(value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, normalizeBaseUrl(value));
  } catch {
    // Storage blocked: the default stays in use.
  }
  listeners.forEach((listener) => listener());
}

/** The base URL in use; the configured default during server rendering. */
export function useApiBaseUrl(): string {
  return useSyncExternalStore(subscribe, readOverride, () => API_BASE_URL);
}
