import {
  LayoutDashboard,
  ClipboardList,
  FileSpreadsheet,
  Gavel,
  FileSignature,
  ShoppingCart,
  Building2,
  ShieldCheck,
  FolderOpen,
  Bell,
  Settings,
} from "lucide-react";
import type { AppModule } from "@/lib/enums";

export interface NavItem {
  href: string;
  label: string;
  module: AppModule;
  icon: React.ComponentType<{ className?: string }>;
  /** Mots-clés supplémentaires pour la recherche ⌘K. */
  keywords?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Principal",
    items: [
      { href: "/dashboard", label: "Tableau de bord", module: "DASHBOARD", icon: LayoutDashboard, keywords: "accueil kpi synthèse" },
      { href: "/alertes", label: "Alertes", module: "ALERTES", icon: Bell, keywords: "retards échéances notifications" },
    ],
  },
  {
    title: "Passation",
    items: [
      { href: "/ppm", label: "Plan de passation", module: "PPM", icon: ClipboardList, keywords: "ppm marchés prévu réalisé" },
      { href: "/ppm/identification", label: "Identification", module: "PPM", icon: FileSpreadsheet, keywords: "fiche budget ami coût total" },
      { href: "/passation", label: "Procédures", module: "PASSATION", icon: Gavel, keywords: "étapes validation non-objection" },
    ],
  },
  {
    title: "Exécution",
    items: [
      { href: "/contrats", label: "Contrats & exécution", module: "CONTRATS", icon: FileSignature, keywords: "garanties paiements réceptions avenants" },
      { href: "/achats", label: "Achats sous seuil", module: "ACHATS", icon: ShoppingCart, keywords: "demande achat cotation" },
    ],
  },
  {
    title: "Conformité",
    items: [
      { href: "/tiers", label: "Tiers & Due Diligence", module: "TIERS", icon: ShieldCheck, keywords: "screening risque scoring intégrité" },
      { href: "/fournisseurs", label: "Fournisseurs", module: "FOURNISSEURS", icon: Building2, keywords: "prestataires évaluation performance" },
    ],
  },
  {
    title: "Ressources",
    items: [
      { href: "/ged", label: "Documents", module: "GED", icon: FolderOpen, keywords: "ged pièces versions archives" },
      { href: "/admin", label: "Administration", module: "ADMIN", icon: Settings, keywords: "utilisateurs droits journal directions" },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);

/**
 * Renvoie le `href` de l'entrée active : la correspondance la PLUS LONGUE.
 * Évite que `/ppm/identification` allume aussi « Plan de passation » (`/ppm`).
 */
export function activeNavHref(pathname: string, hrefs: string[] = ALL_NAV_ITEMS.map((i) => i.href)): string | null {
  let best: string | null = null;
  for (const href of hrefs) {
    if (pathname === href || pathname.startsWith(href + "/")) {
      if (!best || href.length > best.length) best = href;
    }
  }
  return best;
}
