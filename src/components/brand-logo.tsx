import { useId } from "react";

import { cn } from "@/lib/utils";

/** ROADGUARD AI mark: a shield holding a road that runs to the horizon, with two sensor nodes. */
export function BrandMark({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8 shrink-0", className)} role="img" aria-label="ROADGUARD AI">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--info)" />
        </linearGradient>
      </defs>
      <path
        d="M16 2.5 4.5 6.8v8.6c0 6.7 4.7 11.8 11.5 14.1 6.8-2.3 11.5-7.4 11.5-14.1V6.8L16 2.5Z"
        fill={`url(#${id})`}
        fillOpacity="0.12"
        stroke={`url(#${id})`}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M11.4 24.6 14.4 9.5M20.6 24.6 17.6 9.5"
        stroke={`url(#${id})`}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M16 11.5v2.2M16 16v2.6M16 21v2.8"
        stroke="var(--foreground)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="9.2" cy="11" r="1.3" fill="var(--primary)" />
      <circle cx="22.8" cy="11" r="1.3" fill="var(--info)" />
    </svg>
  );
}

export function BrandLogo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      {!compact && (
        <span className="font-display text-[1.05rem] leading-none font-bold tracking-[0.12em] text-foreground">
          ROADGUARD <span className="text-primary">AI</span>
        </span>
      )}
    </span>
  );
}
