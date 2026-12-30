import { useSyncExternalStore } from "react";

import type { Stats } from "@/lib/api";

/**
 * Counts received from the backend since this browser tab opened, one sample per successful
 * stats read. Real readings only: nothing is added when a request fails.
 */
export type StatsSample = { at: number; vehicles: number | null; pedestrians: number | null };

const MAX_SAMPLES = 240;
const EMPTY: readonly StatsSample[] = [];
let samples: readonly StatsSample[] = EMPTY;
let source: string | null = null;
const listeners = new Set<() => void>();

export function recordStatsSample(baseUrl: string, stats: Stats) {
  const previous = source === baseUrl ? samples : EMPTY;
  source = baseUrl;
  samples = [
    ...previous,
    { at: Date.now(), vehicles: stats.vehicles, pedestrians: stats.pedestrians },
  ].slice(-MAX_SAMPLES);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStatsHistory(): readonly StatsSample[] {
  return useSyncExternalStore(
    subscribe,
    () => samples,
    () => EMPTY,
  );
}
