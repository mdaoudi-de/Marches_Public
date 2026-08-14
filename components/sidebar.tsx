"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { canView } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { BrandLockup, BrandMark } from "@/components/brand";
import { NAV_SECTIONS, activeNavHref } from "@/components/nav-items";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const COLLAPSE_KEY = "pbt.sidebar.collapsed";

/**
 * Contenu de navigation — partagé entre la barre latérale (bureau)
 * et le tiroir mobile, afin qu'ils ne divergent jamais.
 */
export function SidebarNav({
  role,
  alertCount,
  collapsed = false,
  onNavigate,
}: {
  role: string;
  alertCount: number;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const sections = NAV_SECTIONS.map((s) => ({
    ...s,
    items: s.items.filter((i) => canView(role, i.module)),
  })).filter((s) => s.items.length > 0);

  const active = activeNavHref(
    pathname,
    sections.flatMap((s) => s.items.map((i) => i.href)),
  );

  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {sections.map((section) => (
        <div key={section.title}>
          {!collapsed && (
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-sidebar-section">
              {section.title}
            </p>
          )}
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.href;
              const badge = item.module === "ALERTES" && alertCount > 0 ? alertCount : null;

              const link = (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                    collapsed && "justify-center px-0",
                    isActive
                      ? "bg-brand-600/15 font-medium text-white"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-white",
                  )}
                >
                  {isActive && (
                    <span aria-hidden className="absolute inset-y-1.5 left-0 w-0.5 rounded-r-full bg-brand-400" />
                  )}
                  <Icon className={cn("h-4 w-4 shrink-0", isActive && "text-brand-300")} />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {badge !== null &&
                    (collapsed ? (
                      <span className="absolute right-2 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
                    ) : (
                      <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                        {badge}
                      </span>
                    ))}
                </Link>
              );

              return collapsed ? (
                <Tooltip key={item.href} delayDuration={0}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              ) : (
                link
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar({ role, alertCount }: { role: string; alertCount: number }) {
  const [collapsed, setCollapsed] = React.useState(false);

  // Préférence restaurée après montage : évite toute divergence d'hydratation.
  React.useEffect(() => {
    setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);

  const toggle = () => {
    setCollapsed((c) => {
      window.localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      return !c;
    });
  };

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex",
          collapsed ? "w-[68px]" : "w-64",
        )}
      >
        <div className={cn("flex items-center px-4 py-4", collapsed && "justify-center px-0")}>
          <Link href="/dashboard" aria-label="Probitech — tableau de bord">
            {collapsed ? <BrandMark /> : <BrandLockup subtitle="FONAREV" />}
          </Link>
        </div>

        <SidebarNav role={role} alertCount={alertCount} collapsed={collapsed} />

        <div className="border-t border-sidebar-border p-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Déplier le menu" : "Replier le menu"}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-white",
              collapsed && "justify-center px-0",
            )}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed && <span>Replier</span>}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
