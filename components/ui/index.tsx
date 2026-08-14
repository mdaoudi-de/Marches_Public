import * as React from "react";
import Link from "next/link";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { Tone } from "@/components/ui-types";

/*
 * Primitives de l'application.
 *
 * ⚠️ Les SIGNATURES de ce fichier sont un contrat : ~400 appels dans 26 fichiers
 * en dépendent. On fait évoluer l'apparence à l'intérieur, jamais l'API.
 */

/* ------------------------------------------------------------------ Buttons */

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg" | "icon";

const button = cva(
  cn(
    "inline-flex shrink-0 items-center justify-center rounded-lg border font-medium whitespace-nowrap",
    "transition-[color,background-color,border-color,box-shadow,transform] duration-150 cursor-pointer",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-50 active:translate-y-px",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ),
  {
    variants: {
      variant: {
        primary: "border-transparent bg-brand-600 text-white shadow-sm hover:bg-brand-700 hover:shadow-md",
        secondary: "border-transparent bg-slate-800 text-white shadow-sm hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600",
        outline: "border-border bg-card text-foreground hover:bg-muted",
        ghost: "border-transparent bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
        danger: "border-transparent bg-red-600 text-white shadow-sm hover:bg-red-700",
        success: "border-transparent bg-emerald-600 text-white shadow-sm hover:bg-emerald-700",
      },
      size: {
        sm: "gap-1 px-2.5 py-1.5 text-xs [&_svg]:size-3.5",
        md: "gap-1.5 px-3.5 py-2 text-sm [&_svg]:size-4",
        lg: "gap-2 px-5 py-2.5 text-base [&_svg]:size-5",
        icon: "h-9 w-9 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function buttonClasses(variant: Variant = "primary", size: Size = "md") {
  return button({ variant, size });
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  asChild,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(button({ variant, size }), className)} {...props} />;
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn(button({ variant, size }), className)}>
      {children}
    </Link>
  );
}

/* -------------------------------------------------------------------- Cards */

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card text-card-foreground shadow-card", className)}>
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 border-b border-border px-5 py-4", className)}>
      <div className="min-w-0">
        <h3 className="truncate font-semibold tracking-tight text-foreground">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("p-5", className)}>{children}</div>;
}

/* --------------------------------------------------------------- Page header */

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------- Badges */

/** Fonds pastel — badges et pastilles d'icône. */
const toneClasses: Record<Tone, string> = {
  slate: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700",
  blue: "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:ring-blue-900",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-900",
  amber: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:ring-amber-900",
  red: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-950 dark:text-red-300 dark:ring-red-900",
  violet: "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:ring-violet-900",
  gray: "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700",
};

/** Dégradés pleins — tuiles colorées du tableau de bord. */
const toneGradients: Record<Tone, string> = {
  slate: "from-slate-500 to-slate-700",
  blue: "from-blue-500 to-blue-700",
  green: "from-emerald-400 to-emerald-600",
  amber: "from-amber-400 to-orange-500",
  red: "from-rose-500 to-red-600",
  violet: "from-violet-500 to-purple-600",
  gray: "from-gray-400 to-gray-600",
};

export function Badge({
  tone = "slate",
  children,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------- Stat tile */

export function StatCard({
  label,
  value,
  hint,
  tone = "slate",
  icon,
  href,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: Tone;
  icon?: React.ReactNode;
  href?: string;
}) {
  const body = (
    <Card
      className={cn(
        "group relative h-full overflow-hidden p-4",
        href && "transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift",
      )}
    >
      {/* Filet de couleur en haut de tuile, révélé au survol */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-60 transition-opacity",
          toneGradients[tone],
          href && "group-hover:opacity-100",
        )}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-sm font-medium text-muted-foreground">{label}</p>
        {icon && <span className={cn("rounded-lg p-1.5 ring-1 ring-inset", toneClasses[tone])}>{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-foreground tabular-nums">{value}</p>
      {hint && <p className="mt-1 truncate text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
  return href ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}

/** Tuile pleine couleur — accès rapide du tableau de bord (cf. maquette de référence). */
export function TileCard({
  label,
  count,
  icon,
  tone = "green",
  href,
}: {
  label: string;
  count?: React.ReactNode;
  icon: React.ReactNode;
  tone?: Tone;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex aspect-square flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br p-4 text-white shadow-card",
        "transition-all duration-200 hover:-translate-y-1 hover:shadow-lift",
        toneGradients[tone],
      )}
    >
      <span aria-hidden className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-125" />
      <div className="flex items-start justify-between">
        <span className="[&_svg]:size-6">{icon}</span>
        {count !== undefined && <span className="text-lg font-bold tabular-nums">{count}</span>}
      </div>
      <span className="relative text-xs font-semibold uppercase leading-tight tracking-wide">{label}</span>
    </Link>
  );
}

/* ------------------------------------------------------------- Empty state */

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center">
      <p className="font-medium text-foreground">{title}</p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

/* ----------------------------------------------------------- Form primitives */

export function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

const fieldBase = cn(
  "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground shadow-sm",
  "transition-colors placeholder:text-muted-foreground",
  "focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldBase, className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldBase, "min-h-20 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldBase, "cursor-pointer pr-8", className)} {...props}>
      {children}
    </select>
  );
}

/* ------------------------------------------------------------ Progress bar */

export function Progress({ value, tone = "blue" }: { value: number; tone?: Tone }) {
  const barTone: Record<Tone, string> = {
    slate: "from-slate-400 to-slate-600",
    blue: "from-brand-400 to-brand-600",
    green: "from-emerald-400 to-emerald-600",
    amber: "from-amber-400 to-orange-500",
    red: "from-rose-400 to-red-600",
    violet: "from-violet-400 to-purple-600",
    gray: "from-gray-300 to-gray-500",
  };
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={cn("h-full rounded-full bg-gradient-to-r transition-[width] duration-500", barTone[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
