/**
 * Fiche « Identification du projet / marché » (retour référent).
 * Table récapitulative par nature — réutilisée par l'écran /ppm/identification
 * ET par l'export Excel (une seule source de vérité pour le regroupement).
 *
 * 4 groupes : Travaux, Fournitures & Services, Prestations intellectuelles
 * (depuis les marchés, par `nature`) + Achats sous seuil (depuis PurchaseRequest).
 * Montants en USD (cohérence plateforme, cf. lib/config CURRENCY_LABEL).
 */
import { NATURE_LABELS, type MarketNature } from "@/lib/enums";

/** Libellés des 5 colonnes de la fiche d'identification (ordre officiel PPM). */
export const IDENT_COLUMNS = [
  "Intitulé du projet / marché",
  "Montant budget (USD)",
  "Code Budget",
  "N° AMI",
  "Méthode de passation",
] as const;

export type IdentRow = {
  intitule: string;
  montantUSD: number;
  budgetCode: string | null;
  amiNumber: string | null;
  procedureType: string | null;
};

export type IdentGroup = {
  key: string; // TRAVAUX | FOURNITURES_SERVICES | PRESTATIONS_INTELLECTUELLES | ACHAT
  label: string;
  rows: IdentRow[];
  total: number; // Σ des montants (USD)
};

/** Forme minimale d'un marché (compatible résultat Prisma). */
export type IdentMarket = {
  nature: string;
  intitule: string;
  budgetAmountFC: number;
  budgetCode: string | null;
  amiNumber: string | null;
  procedureType: string | null;
};

/** Forme minimale d'un achat sous seuil (compatible résultat Prisma). */
export type IdentPurchase = {
  description: string;
  estimatedAmountFC: number;
  budgetCode: string | null;
  procedureType: string | null;
};

const MARKET_NATURES: MarketNature[] = [
  "TRAVAUX",
  "FOURNITURES_SERVICES",
  "PRESTATIONS_INTELLECTUELLES",
];

const sum = (rows: IdentRow[]) => rows.reduce((s, r) => s + (r.montantUSD || 0), 0);

/** Construit les 4 groupes d'identification (3 natures de marché + Achats). */
export function buildIdentificationGroups(
  markets: IdentMarket[],
  achats: IdentPurchase[],
): IdentGroup[] {
  const groups: IdentGroup[] = MARKET_NATURES.map((nature) => {
    const rows: IdentRow[] = markets
      .filter((m) => m.nature === nature)
      .map((m) => ({
        intitule: m.intitule,
        montantUSD: m.budgetAmountFC,
        budgetCode: m.budgetCode,
        amiNumber: m.amiNumber,
        procedureType: m.procedureType,
      }));
    return { key: nature, label: NATURE_LABELS[nature], rows, total: sum(rows) };
  });

  const achatRows: IdentRow[] = achats.map((a) => ({
    intitule: a.description,
    montantUSD: a.estimatedAmountFC,
    budgetCode: a.budgetCode,
    amiNumber: null, // AMI non applicable aux achats sous seuil
    procedureType: a.procedureType,
  }));
  groups.push({ key: "ACHAT", label: "Achats sous seuil", rows: achatRows, total: sum(achatRows) });

  return groups;
}
