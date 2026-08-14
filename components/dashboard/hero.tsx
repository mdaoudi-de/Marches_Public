import { LiveClock } from "@/components/dashboard/live-clock";

/**
 * Bandeau d'accueil — dégradé profond, halos organiques (cf. `.hero-orbs`
 * dans globals.css) et tuiles d'accès rapide.
 */
export function DashboardHero({
  fullName,
  organizationName,
  dateLabel,
  children,
}: {
  fullName: string;
  organizationName: string;
  dateLabel: string;
  /** Tuiles d'accès rapide. */
  children?: React.ReactNode;
}) {
  const firstName = fullName.split(" ")[0] ?? fullName;

  return (
    <section className="hero-orbs relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b1f4b] via-[#2c2a72] to-[#123a6b] p-6 shadow-lift lg:p-8">
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Bienvenue</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white lg:text-4xl">{firstName}</h1>
          <p className="mt-1 text-lg font-semibold text-brand-300">{organizationName}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            Probitech pilote le cycle de vie complet de vos marchés publics — plan de passation, exécution des
            contrats, due diligence des tiers et alertes — sur une seule plateforme.
          </p>
        </div>
        <LiveClock dateLabel={dateLabel} />
      </div>

      {children && <div className="relative mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-2xl">{children}</div>}
    </section>
  );
}
