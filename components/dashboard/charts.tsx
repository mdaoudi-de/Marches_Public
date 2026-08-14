"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  AreaChart, Area,
} from "recharts";
import { cn } from "@/lib/utils";

/**
 * Palette branchée sur les jetons de thème (`app/globals.css`) : les graphiques
 * suivent désormais la marque et basculent avec le mode sombre.
 */
const COLORS: Record<string, string> = {
  brand: "var(--chart-1)",
  blue: "var(--chart-2)",
  violet: "var(--chart-3)",
  amber: "var(--chart-4)",
  red: "var(--chart-5)",
  green: "var(--chart-6)",
  slate: "var(--chart-7)",
  gray: "var(--chart-7)",
};

const colorOf = (tone?: string) => COLORS[tone ?? "slate"] ?? COLORS.slate;

type Point = { name: string; value: number; color?: string; href?: string };

/* ------------------------------------------------------------------ Tooltip */

function ChartTooltip({
  active, payload, unit,
}: { active?: boolean; payload?: any[]; unit?: string }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  const tone = p.payload?.color as string | undefined;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lift">
      <p className="flex items-center gap-2 text-xs font-medium text-popover-foreground">
        <span className="h-2 w-2 rounded-full" style={{ background: colorOf(tone) }} />
        {p.payload?.name ?? p.name}
      </p>
      <p className="mt-0.5 text-sm font-bold tabular-nums text-popover-foreground">
        {p.value}
        {unit ? ` ${unit}` : ""}
      </p>
      {p.payload?.href && <p className="mt-1 text-[11px] text-muted-foreground">Cliquer pour ouvrir</p>}
    </div>
  );
}

const AXIS = { fontSize: 11, fill: "var(--muted-foreground)" } as const;

/* ------------------------------------------------------------------- Légende */

/**
 * Légende cliquable sous un graphique. Chaque entrée est un vrai lien `<a>`
 * (rendu côté serveur, donc cliquable même sans hydratation) : cible large et
 * évidente, qui règle le « clic dans une zone morte du graphique » remonté par
 * le référent (centre du donut, espaces entre barres, libellés d'axe…).
 */
export function ChartLegend({ data, unit }: { data: Point[]; unit?: string }) {
  if (!data.length) return null;
  return (
    <div className="mt-4 flex flex-wrap gap-1.5">
      {data.map((d, i) => {
        const inner = (
          <>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colorOf(d.color) }} />
            <span className="truncate">{d.name}</span>
            <span className="font-semibold tabular-nums text-foreground">
              {d.value}
              {unit ? ` ${unit}` : ""}
            </span>
          </>
        );
        const base =
          "inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground";
        return d.href ? (
          <Link
            key={i}
            href={d.href}
            className={cn(base, "transition-colors hover:border-brand-300 hover:bg-muted hover:text-foreground")}
          >
            {inner}
          </Link>
        ) : (
          <span key={i} className={base}>
            {inner}
          </span>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------- Charts */

/** Recharts passe (datum, index, event) : le `href` est sur le datum. */
function useGo() {
  const router = useRouter();
  return React.useCallback(
    (e: any) => {
      const href = e?.href ?? e?.payload?.href;
      if (href) router.push(href);
    },
    [router],
  );
}

export function StatusDonut({ data }: { data: Point[] }) {
  const go = useGo();
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={88}
            paddingAngle={3}
            cornerRadius={4}
            stroke="none"
            onClick={go}
            className="cursor-pointer focus:outline-none"
          >
            {data.map((d, i) => (
              <Cell key={i} fill={colorOf(d.color)} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      {/* Total au centre — le trou du donut n'est plus un espace mort visuel. */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold tabular-nums text-foreground">{total}</span>
        <span className="text-[11px] uppercase tracking-wide text-muted-foreground">total</span>
      </div>
    </div>
  );
}

export function SimpleBar({
  data, color = "blue", height = 220,
}: {
  data: Point[];
  color?: string;
  height?: number;
}) {
  const go = useGo();
  const clickable = data.some((d) => d.href);
  const gradId = React.useId();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -12, bottom: 5 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colorOf(color)} stopOpacity={0.95} />
            <stop offset="100%" stopColor={colorOf(color)} stopOpacity={0.5} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
        <XAxis dataKey="name" tick={AXIS} interval={0} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} allowDecimals={false} axisLine={false} tickLine={false} width={32} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
        <Bar
          dataKey="value"
          fill={`url(#${gradId})`}
          radius={[6, 6, 0, 0]}
          maxBarSize={56}
          onClick={go}
          className={clickable ? "cursor-pointer" : undefined}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function HBar({ data, unit }: { data: Point[]; unit?: string }) {
  const go = useGo();
  const clickable = data.some((d) => d.href);
  return (
    <ResponsiveContainer width="100%" height={Math.max(120, data.length * 38)}>
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 6, bottom: 5 }}>
        <XAxis type="number" tick={AXIS} allowDecimals={false} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" width={96} tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
        <Bar
          dataKey="value"
          radius={[0, 6, 6, 0]}
          maxBarSize={22}
          onClick={go}
          className={clickable ? "cursor-pointer" : undefined}
        >
          {data.map((d, i) => (
            <Cell key={i} fill={colorOf(d.color ?? "red")} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Courbe de tendance compacte — bandeau KPI. */
export function TrendArea({
  data, color = "brand", height = 56,
}: {
  data: { name: string; value: number }[];
  color?: string;
  height?: number;
}) {
  const gradId = React.useId();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colorOf(color)} stopOpacity={0.35} />
            <stop offset="100%" stopColor={colorOf(color)} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={colorOf(color)}
          strokeWidth={2}
          fill={`url(#${gradId})`}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
