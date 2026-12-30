import { Link, useRouterState } from "@tanstack/react-router";
import { Activity, LayoutDashboard, LineChart, Settings, TriangleAlert, Video } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { ConnectionBadge } from "@/components/dashboard/connection-badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { useApiBaseUrl } from "@/lib/api-config";

const monitor = [
  { title: "Overview", to: "/", icon: LayoutDashboard },
  { title: "Live Monitoring", to: "/live", icon: Video },
  { title: "Analytics", to: "/analytics", icon: LineChart },
  { title: "Incidents", to: "/incidents", icon: TriangleAlert },
] as const;

const system = [{ title: "Settings", to: "/settings", icon: Settings }] as const;

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  const baseUrl = useApiBaseUrl();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center border-b border-sidebar-border px-3">
        <Link to="/" aria-label="ROADGUARD AI overview">
          <BrandLogo compact={collapsed} />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {[
          { label: "Monitor", items: monitor },
          { label: "System", items: system },
        ].map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="label-caps">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.to}
                      tooltip={item.title}
                      className="data-[active=true]:bg-primary/12 data-[active=true]:text-primary"
                    >
                      <Link to={item.to}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-3">
        {collapsed ? (
          <Activity className="mx-auto size-4 text-muted-foreground" aria-hidden />
        ) : (
          <div className="space-y-2">
            <p className="label-caps text-muted-foreground">Backend</p>
            <ConnectionBadge />
            <p className="truncate font-mono text-xs text-muted-foreground" title={baseUrl}>
              {baseUrl}
            </p>
          </div>
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
