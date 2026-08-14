"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarDays, Menu, Search, Settings, ChevronsUpDown } from "lucide-react";
import { ROLE_LABELS, label } from "@/lib/enums";
import { formatDate } from "@/lib/utils";
import { BrandLockup } from "@/components/brand";
import { SidebarNav } from "@/components/sidebar";
import { CommandPalette } from "@/components/command-palette";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, initialsOf } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Topbar({
  fullName,
  role,
  alertCount,
  organizationName,
  referenceDate,
}: {
  fullName: string;
  role: string;
  alertCount: number;
  organizationName: string;
  /** Date de référence de la démonstration ; `null` en exploitation réelle. */
  referenceDate: Date | null;
}) {
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [navOpen, setNavOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-card/80 px-3 py-2.5 backdrop-blur-md lg:px-6">
      {/* Tiroir de navigation — mobile et tablette */}
      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetTrigger
          aria-label="Ouvrir le menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent side="left" className="border-r border-sidebar-border bg-sidebar" hideClose>
          <SheetTitle className="sr-only">Navigation principale</SheetTitle>
          <div className="px-4 py-4">
            <BrandLockup subtitle={organizationName} />
          </div>
          <SidebarNav role={role} alertCount={alertCount} onNavigate={() => setNavOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Organisation active — deviendra le sélecteur multi-organisations (phase 3). */}
      <div className="hidden items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 sm:flex">
        <span className="rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
          {organizationName}
        </span>
        <span className="text-xs text-muted-foreground">Autorité contractante</span>
        <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground/50" />
      </div>

      {/* Recherche ⌘K */}
      <button
        type="button"
        onClick={() => setCmdOpen(true)}
        className="group flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted sm:max-w-xs"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="truncate">Rechercher…</span>
        <kbd className="ml-auto hidden shrink-0 rounded border border-border bg-card px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground sm:inline-block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium text-foreground">{fullName}</p>
              <p className="text-[11px] text-muted-foreground">{label(ROLE_LABELS, role)}</p>
            </div>
            <Avatar className="h-8 w-8">
              <AvatarFallback>{initialsOf(fullName)}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{fullName}</DropdownMenuLabel>
            <div className="px-2.5 pb-1.5 text-xs text-muted-foreground">{label(ROLE_LABELS, role)}</div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/admin">
                <Settings className="h-4 w-4" />
                Administration
              </Link>
            </DropdownMenuItem>
            {referenceDate && (
              <>
                <DropdownMenuSeparator />
                <div
                  className="flex items-start gap-2 px-2.5 py-2 text-xs text-muted-foreground"
                  title="Date « aujourd'hui » figée pour rendre la démonstration reproductible."
                >
                  <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Démonstration au <strong className="font-medium text-foreground">{formatDate(referenceDate)}</strong>
                  </span>
                </div>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CommandPalette role={role} open={cmdOpen} onOpenChange={setCmdOpen} />
    </header>
  );
}
