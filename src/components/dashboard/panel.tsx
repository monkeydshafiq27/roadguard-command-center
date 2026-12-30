import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Panel({
  title,
  eyebrow,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-lg border bg-card", className)}>
      <header className="flex min-h-12 items-center justify-between gap-3 border-b px-4 py-2">
        <div className="min-w-0">
          {eyebrow && <p className="label-caps text-muted-foreground">{eyebrow}</p>}
          <h2 className="truncate font-display text-sm font-semibold tracking-wide">{title}</h2>
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </header>
      <div className={cn("flex min-h-0 flex-1 flex-col p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

const TONES = {
  muted: "text-muted-foreground",
  primary: "text-primary",
  destructive: "text-destructive",
} as const;

export function PanelMessage({
  icon: Icon,
  title,
  detail,
  tone = "muted",
  badge,
  action,
  spin = false,
  className,
}: {
  icon: LucideIcon;
  title: string;
  detail?: string;
  tone?: keyof typeof TONES;
  badge?: string;
  action?: ReactNode;
  spin?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-40 flex-1 flex-col items-center justify-center gap-2 px-6 py-8 text-center",
        className,
      )}
    >
      {badge && (
        <span className="label-caps rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-primary">
          {badge}
        </span>
      )}
      <Icon className={cn("size-7", TONES[tone], spin && "animate-spin")} aria-hidden />
      <p className="font-display text-base font-semibold">{title}</p>
      {detail && <p className="max-w-md text-sm text-muted-foreground">{detail}</p>}
      {action}
    </div>
  );
}

export function ComingSoon({
  icon,
  feature,
  className,
}: {
  icon: LucideIcon;
  feature: string;
  className?: string;
}) {
  return (
    <PanelMessage
      icon={icon}
      badge="Coming soon"
      title={`${feature} is not available yet`}
      detail="The backend does not provide this data yet, so nothing is shown here. It switches on once its path is set in the API configuration."
      {...(className ? { className } : {})}
    />
  );
}
