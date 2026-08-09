import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader, LinkButton, Card, CardHeader, CardBody, EmptyState } from "@/components/ui";
import { formatFC, formatCompactFC } from "@/lib/utils";
import { label, PROCEDURE_LABELS } from "@/lib/enums";
import { FISCAL_YEAR } from "@/lib/config";
import { buildIdentificationGroups, IDENT_COLUMNS } from "@/lib/identification";

/**
 * Fiche « Identification du projet / marché » (retour référent) — récapitulatif
 * par nature : Travaux, Fournitures, Prestations intellectuelles, Achats sous seuil.
 */
export default async function IdentificationPage() {
  await getCurrentUser(); // mode démo sans authentification (garde)

  const [markets, achats] = await Promise.all([
    prisma.market.findMany({
      orderBy: { reference: "asc" },
      select: { nature: true, intitule: true, budgetAmountFC: true, budgetCode: true, amiNumber: true, procedureType: true },
    }),
    prisma.purchaseRequest.findMany({
      orderBy: { reference: "asc" },
      select: { description: true, estimatedAmountFC: true, budgetCode: true, procedureType: true },
    }),
  ]);

  const groups = buildIdentificationGroups(markets, achats);
  const grandTotal = groups.reduce((s, g) => s + g.total, 0);

  return (
    <>
      <PageHeader
        title="Identification des projets / marchés"
        subtitle={`Fiche du plan de passation par nature — exercice ${FISCAL_YEAR} · total ${formatCompactFC(grandTotal)}`}
        actions={
          <LinkButton href="/api/export/ppm" variant="outline">
            <Download className="h-4 w-4" /> Export Excel
          </LinkButton>
        }
      />

      <div className="space-y-5">
        {groups.map((g) => (
          <Card key={g.key}>
            <CardHeader title={g.label} subtitle={`${g.rows.length} ligne(s)`} />
            <CardBody className="p-0">
              {g.rows.length === 0 ? (
                <div className="p-4">
                  <EmptyState title="Aucune ligne pour cette nature." />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        {IDENT_COLUMNS.map((c) => (
                          <th key={c}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {g.rows.map((r, i) => (
                        <tr key={i}>
                          <td className="max-w-sm text-slate-800">{r.intitule}</td>
                          <td className="whitespace-nowrap text-slate-600">{formatFC(r.montantUSD)}</td>
                          <td className="whitespace-nowrap text-slate-600">{r.budgetCode ?? "—"}</td>
                          <td className="whitespace-nowrap text-slate-600">{r.amiNumber ?? "—"}</td>
                          <td className="text-slate-600">{r.procedureType ? label(PROCEDURE_LABELS, r.procedureType) : "—"}</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50 font-semibold text-slate-800">
                        <td className="text-right">Coût Total</td>
                        <td className="whitespace-nowrap">{formatFC(g.total)}</td>
                        <td colSpan={3} />
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>
        ))}
      </div>
    </>
  );
}
