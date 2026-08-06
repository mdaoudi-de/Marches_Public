import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { buildTiersPdf, type ExportTier } from "@/lib/exports";
import { RUBRIC_ORDER, CONTROL_ORDER, DD_ORDER } from "@/lib/enums";

export const runtime = "nodejs";

function ord<T>(arr: T[], list: readonly string[], key: (x: T) => string): T[] {
  return [...arr].sort((a, b) => list.indexOf(key(a)) - list.indexOf(key(b)));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const { id } = await params;
  const p = await prisma.thirdPartyProfile.findUnique({
    where: { id: Number(id) },
    include: { supplier: { select: { name: true } }, rubrics: true, controls: true, documents: true, answers: true },
  });
  if (!p) return NextResponse.json({ error: "Tiers introuvable" }, { status: 404 });

  const data: ExportTier = {
    denomination: p.denomination,
    supplierName: p.supplier?.name ?? null,
    riskScore: p.riskScore,
    riskLevel: p.riskLevel,
    decision: p.decision,
    recommendation: p.recommendation,
    mitigation: p.mitigation,
    rubrics: ord(p.rubrics, RUBRIC_ORDER, (r) => r.rubricKey).map((r) => ({ rubricKey: r.rubricKey, weightPct: r.weightPct, riskScore: r.riskScore, justification: r.justification })),
    controls: ord(p.controls, CONTROL_ORDER, (c) => c.controlKey).map((c) => ({ controlKey: c.controlKey, triggered: c.triggered, computed: c.computed })),
    docs: {
      total: p.documents.length,
      ok: p.documents.filter((d) => d.controlStatus === "OK").length,
      expired: p.documents.filter((d) => d.controlStatus === "EXPIRE").length,
      missing: p.documents.filter((d) => d.controlStatus === "MANQUANT").length,
    },
    answers: ord(p.answers, DD_ORDER, (a) => a.questionKey).map((a) => ({ questionKey: a.questionKey, answer: a.answer })),
  };

  await logAudit({ userId: user.id, action: "EXPORT", module: "TIERS", entityType: "ThirdPartyProfile", entityId: p.id, detail: `Export PDF de la fiche tiers ${p.denomination}` });

  const buf = await buildTiersPdf(data);
  const safe = p.denomination.replace(/[^a-zA-Z0-9]+/g, "-").slice(0, 40);
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="tiers-${safe}.pdf"`,
    },
  });
}
