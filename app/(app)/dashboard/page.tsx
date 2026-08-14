import Link from "next/link";
import {
  Briefcase, TrendingUp, AlertTriangle, Bell, Wallet, FileSignature, ShieldCheck, Layers,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { Card, CardHeader, CardBody, EmptyState, TileCard } from "@/components/ui";
import { AlertSeverityBadge } from "@/components/badges";
import { StatusDonut, SimpleBar, HBar, ChartLegend } from "@/components/dashboard/charts";
import { DashboardHero } from "@/components/dashboard/hero";
import { marketProgress } from "@/lib/ecarts";
import { formatCompactFC, formatDateTime, humanDelay } from "@/lib/utils";
import { CONTRACTING_AUTHORITY, today } from "@/lib/config";
import {
  MARKET_STATUS_LABELS, MARKET_STATUS_TONE, NATURE_SHORT, ALERT_TYPE_LABELS,
  AUDIT_ACTION_LABELS, label,
} from "@/lib/enums";

/** Page de destination d'une entrée du journal d'audit (rend « Activité récente » cliquable). */
const MODULE_PATH: Record<string, string> = {
  PPM: "/ppm", PASSATION: "/passation", CONTRATS: "/contrats", ACHATS: "/achats",
  FOURNISSEURS: "/fournisseurs", GED: "/ged", TIERS: "/tiers", ALERTES: "/alertes", ADMIN: "/admin/journal",
};
function auditHref(e: { module: string; entityType: string | null; entityId: number | null }): string {
  if (e.entityId && e.entityType === "Market") return `/ppm/${e.entityId}`;
  if (e.entityId && e.entityType === "ThirdPartyProfile") return `/tiers/${e.entityId}`;
  return MODULE_PATH[e.module] ?? "/admin/journal";
}

/** Cellule du bandeau d'indicateurs — cliquable dans son intégralité. */
function Kpi({
  icon, value, label: text, hint, href, tone = "text-brand-600",
}: {
  icon: React.ReactNode;
  value: React.ReactNode;
  label: string;
  hint?: string;
  href: string;
  tone?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-lg px-4 py-4 transition-colors hover:bg-muted"
    >
      <span className={`shrink-0 rounded-lg bg-muted p-2 ${tone} [&_svg]:size-4.5`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-tight tabular-nums text-foreground">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{text}</p>
        {hint && <p className="truncate text-[11px] text-muted-foreground/70">{hint}</p>}
      </div>
    </Link>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();
  const markets = await prisma.market.findMany({ include: { steps: true } });
  const progresses = markets.map((m) => ({ m, p: marketProgress(m.steps) }));

  const totalSteps = progresses.reduce((s, x) => s + x.p.total, 0);
  const realizedSteps = progresses.reduce((s, x) => s + x.p.realises, 0);
  const tauxGlobal = totalSteps ? Math.round((realizedSteps / totalSteps) * 100) : 0;
  const enRetard = progresses.filter((x) => x.p.enRetard > 0).length;
  const enCours = markets.filter((m) => !["PREVU", "CLOTURE"].includes(m.status)).length;
  const budgetTotal = markets.reduce((s, m) => s + m.budgetAmountFC, 0);
  const contractualise = markets.reduce((s, m) => s + (m.contractAmountFC ?? 0), 0);

  const [activeAlerts, tiersARisque, contractCount] = await Promise.all([
    prisma.alert.count({ where: { status: "ACTIVE" } }),
    prisma.thirdPartyProfile.count({ where: { riskLevel: { in: ["ELEVE", "CRITIQUE"] } } }),
    prisma.contract.count(),
  ]);
  const topAlerts = await prisma.alert.findMany({
    where: { status: "ACTIVE" },
    include: { market: { select: { id: true, reference: true } } },
    take: 30,
  });
  topAlerts.sort((a, b) => (a.severity === "CRITIQUE" ? -1 : 1) - (b.severity === "CRITIQUE" ? -1 : 1));

  // Répartitions (cliquables → page concernée)
  const statusData = (Object.keys(MARKET_STATUS_LABELS) as (keyof typeof MARKET_STATUS_LABELS)[])
    .map((k) => ({ name: MARKET_STATUS_LABELS[k], value: markets.filter((m) => m.status === k).length, color: MARKET_STATUS_TONE[k], href: `/ppm?status=${k}` }))
    .filter((d) => d.value > 0);

  const natureData = (Object.keys(NATURE_SHORT) as (keyof typeof NATURE_SHORT)[])
    .map((k) => ({ name: NATURE_SHORT[k], value: markets.filter((m) => m.nature === k).length, color: "violet", href: `/ppm?nature=${k}` }));

  const alertTypeData = (Object.keys(ALERT_TYPE_LABELS) as (keyof typeof ALERT_TYPE_LABELS)[])
    .map((k) => ({ name: label(ALERT_TYPE_LABELS, k).split(" ").slice(0, 2).join(" "), value: topAlerts.filter((a) => a.type === k).length, color: "amber", href: "/alertes" }))
    .filter((d) => d.value > 0);

  const topRetards = progresses
    .filter((x) => x.p.retardMoyen != null && x.p.retardMoyen > 0)
    .sort((a, b) => (b.p.retardMoyen! - a.p.retardMoyen!))
    .slice(0, 6)
    .map((x) => ({ name: x.m.reference, value: x.p.retardMoyen!, color: x.p.retardMoyen! > 15 ? "red" : "amber", href: `/ppm/${x.m.id}` }));

  const audit = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 7, include: { user: { select: { fullName: true } } } });

  const dateLabel = today().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <>
      <DashboardHero fullName={user.fullName} organizationName={CONTRACTING_AUTHORITY} dateLabel={dateLabel}>
        <TileCard label="Marchés" count={markets.length} icon={<Briefcase />} tone="green" href="/ppm" />
        <TileCard label="Alertes actives" count={activeAlerts} icon={<Bell />} tone="amber" href="/alertes" />
        <TileCard label="Tiers à risque" count={tiersARisque} icon={<ShieldCheck />} tone="red" href="/tiers" />
        <TileCard label="Contrats" count={contractCount} icon={<FileSignature />} tone="violet" href="/contrats" />
      </DashboardHero>

      {/* Bandeau d'indicateurs */}
      <Card className="mb-5 overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
          <Kpi icon={<Briefcase />} value={markets.length} label="Marchés" hint={`${enCours} en cours`} href="/ppm" />
          <Kpi icon={<TrendingUp />} value={`${tauxGlobal}%`} label="Exécution globale" hint={`${realizedSteps}/${totalSteps} étapes`} href="/ppm" tone="text-emerald-600" />
          <Kpi icon={<AlertTriangle />} value={enRetard} label="Marchés en retard" href="/ppm?retard=1" tone={enRetard ? "text-red-600" : "text-emerald-600"} />
          <Kpi icon={<Wallet />} value={formatCompactFC(budgetTotal)} label="Budget total" href="/ppm" tone="text-violet-600" />
          <Kpi icon={<Layers />} value={formatCompactFC(contractualise)} label="Contractualisé" href="/contrats" tone="text-blue-600" />
        </div>
      </Card>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Marchés par statut" action={<Link href="/ppm" className="text-xs font-medium text-brand-600 hover:underline">Voir tout</Link>} />
          <CardBody>
            <StatusDonut data={statusData} />
            <ChartLegend data={statusData} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Marchés par nature" action={<Link href="/ppm" className="text-xs font-medium text-brand-600 hover:underline">Voir tout</Link>} />
          <CardBody>
            <SimpleBar data={natureData} color="violet" />
            <ChartLegend data={natureData} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Alertes par type" action={<Link href="/alertes" className="text-xs font-medium text-brand-600 hover:underline">Voir tout</Link>} />
          <CardBody>
            {alertTypeData.length ? (
              <>
                <SimpleBar data={alertTypeData} color="amber" />
                <ChartLegend data={alertTypeData} />
              </>
            ) : <EmptyState title="Aucune alerte active." />}
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Retard moyen — top marchés" subtitle="écart prévu/réalisé (jours)" action={<Link href="/ppm?retard=1" className="text-xs font-medium text-brand-600 hover:underline">Voir tout</Link>} />
          <CardBody>
            {topRetards.length ? (
              <>
                <HBar data={topRetards} unit="j" />
                <ChartLegend data={topRetards} unit="j" />
              </>
            ) : <EmptyState title="Aucun retard." />}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Alertes prioritaires" action={<Link href="/alertes" className="text-xs font-medium text-brand-600 hover:underline">Tout voir</Link>} />
          <CardBody className="space-y-1 p-2">
            {topAlerts.slice(0, 6).map((a) => (
              <Link key={a.id} href={a.market ? `/ppm/${a.market.id}` : "/alertes"}
                className="flex items-start gap-2.5 rounded-lg p-2 transition-colors hover:bg-muted">
                <AlertSeverityBadge value={a.severity} />
                <div className="min-w-0">
                  <p className="truncate text-sm text-foreground">{a.message}</p>
                  {a.market && <span className="text-xs font-medium text-brand-600">{a.market.reference}</span>}
                </div>
              </Link>
            ))}
            {topAlerts.length === 0 && <EmptyState title="Aucune alerte active." />}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Activité récente" subtitle="journal d'audit" action={<Link href="/admin/journal" className="text-xs font-medium text-brand-600 hover:underline">Tout voir</Link>} />
          <CardBody className="space-y-1 p-2">
            {audit.map((e) => (
              <Link key={e.id} href={auditHref(e)}
                className="block rounded-lg p-2 text-sm transition-colors hover:bg-muted">
                <p className="text-foreground"><span className="font-medium">{label(AUDIT_ACTION_LABELS, e.action)}</span> — {e.detail}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{e.user?.fullName ?? "Système"} · {formatDateTime(e.createdAt)}</p>
              </Link>
            ))}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
