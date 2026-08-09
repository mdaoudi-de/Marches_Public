import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { ecartJours, marketProgress } from "@/lib/ecarts";
import { formatDate, formatFC, humanDelay } from "@/lib/utils";
import {
  NATURE_LABELS, MARKET_STATUS_LABELS, PROCEDURE_LABELS,
  RUBRIC_LABELS, CONTROL_LABELS, RISK_LEVEL_LABELS, DECISION_LABELS,
  DD_QUESTION_LABELS, ANSWER_LABELS, DD_RISKY_ANSWER, label,
} from "@/lib/enums";
import { buildIdentificationGroups, IDENT_COLUMNS, type IdentGroup, type IdentPurchase } from "@/lib/identification";

type StepRow = {
  phaseName: string; stepName: string; stepKind: string;
  plannedDate: Date | null; actualDate: Date | null;
  plannedAmountFC: number | null; actualAmountFC: number | null;
};
export type ExportMarket = {
  reference: string; intitule: string; nature: string; procedureType: string;
  budgetAmountFC: number; contractAmountFC: number | null; status: string;
  budgetCode: string | null; amiNumber: string | null; steps: StepRow[];
};

const NATURES: (keyof typeof NATURE_LABELS)[] = ["TRAVAUX", "FOURNITURES_SERVICES", "PRESTATIONS_INTELLECTUELLES"];

/** Masque toute étape de pré-qualification dans les exports (demande référent). */
const isPrequalPhase = (phaseName: string) => /pr[ée]-?qualification/i.test(phaseName);

/* ------------------------------------------------------------------- Excel */
/** Insère la table « Identification du projet / marché » (retour référent). */
function addIdentificationTable(ws: ExcelJS.Worksheet, group: IdentGroup | undefined) {
  if (!group) return;
  const banner = ws.addRow(["IDENTIFICATION DU PROJET / MARCHÉ"]);
  banner.font = { bold: true, size: 11, color: { argb: "FF0D9488" } };
  const hr = ws.addRow([...IDENT_COLUMNS]);
  hr.font = { bold: true };
  hr.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } }));
  for (const r of group.rows) {
    ws.addRow([
      r.intitule,
      formatFC(r.montantUSD),
      r.budgetCode ?? "—",
      r.amiNumber ?? "—",
      r.procedureType ? label(PROCEDURE_LABELS, r.procedureType) : "—",
    ]);
  }
  const total = ws.addRow(["Coût Total", formatFC(group.total)]);
  total.font = { bold: true };
}

export async function buildPpmExcel(markets: ExportMarket[], achats: IdentPurchase[] = []): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Probitech — Suivi des marchés publics";

  const identByKey: Record<string, IdentGroup> = Object.fromEntries(
    buildIdentificationGroups(markets, achats).map((g) => [g.key, g]),
  );

  for (const nature of NATURES) {
    const list = markets.filter((m) => m.nature === nature);
    const ws = wb.addWorksheet(NATURE_LABELS[nature].slice(0, 31));
    ws.columns = [{ width: 40 }, { width: 24 }, { width: 16 }, { width: 16 }, { width: 12 }];

    const title = ws.addRow(["PLAN DE PASSATION DES MARCHÉS — " + NATURE_LABELS[nature]]);
    title.font = { bold: true, size: 13, color: { argb: "FF1D2F69" } };
    ws.addRow(["Période : exercice budgétaire 2026"]).font = { italic: true, color: { argb: "FF888888" } };
    ws.addRow([]);

    // Fiche d'identification (récapitulatif) en tête de feuille.
    addIdentificationTable(ws, identByKey[nature]);
    ws.addRow([]);

    if (list.length === 0) { ws.addRow(["(Aucun marché)"]); continue; }

    for (const m of list) {
      const head = ws.addRow([`${m.reference} — ${m.intitule}`]);
      head.font = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
      head.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF244FD1" } }));
      ws.addRow([
        `Budget : ${formatFC(m.budgetAmountFC)}`,
        `Contrat : ${m.contractAmountFC != null ? formatFC(m.contractAmountFC) : "—"}`,
        `Procédure : ${label(PROCEDURE_LABELS, m.procedureType)}`,
        `Statut : ${label(MARKET_STATUS_LABELS, m.status)}`,
      ]).font = { size: 10, color: { argb: "FF555555" } };

      const hr = ws.addRow(["Phase", "Étape", "Prévision", "Réalisation", "Écart (j)"]);
      hr.font = { bold: true };
      hr.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } }));

      for (const s of m.steps) {
        if (isPrequalPhase(s.phaseName)) continue; // pré-qualification masquée (demande référent)
        if (s.stepKind === "MONTANT") {
          ws.addRow([s.phaseName, s.stepName,
            s.plannedAmountFC != null ? formatFC(s.plannedAmountFC) : "—",
            s.actualAmountFC != null ? formatFC(s.actualAmountFC) : "—",
            s.actualAmountFC != null && s.plannedAmountFC != null ? formatFC(s.actualAmountFC - s.plannedAmountFC) : "—"]);
        } else {
          const e = ecartJours(s);
          ws.addRow([s.phaseName, s.stepName, formatDate(s.plannedDate), formatDate(s.actualDate), e == null ? "—" : e]);
        }
      }
      ws.addRow([]);
    }
  }

  // Feuille « Achats sous seuil » — uniquement la fiche d'identification (pas de phases).
  const achatGroup = identByKey["ACHAT"];
  if (achatGroup && achatGroup.rows.length > 0) {
    const ws = wb.addWorksheet("Achats sous seuil");
    ws.columns = [{ width: 40 }, { width: 24 }, { width: 16 }, { width: 16 }, { width: 26 }];
    const title = ws.addRow(["ACHATS SOUS SEUIL — IDENTIFICATION"]);
    title.font = { bold: true, size: 13, color: { argb: "FF1D2F69" } };
    ws.addRow(["Période : exercice budgétaire 2026"]).font = { italic: true, color: { argb: "FF888888" } };
    ws.addRow([]);
    addIdentificationTable(ws, achatGroup);
  }

  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

/* --------------------------------------------------------------------- PDF */
function pdfToBuffer(build: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40 });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    build(doc);
    doc.end();
  });
}

export function buildPpmPdf(markets: ExportMarket[], single: boolean): Promise<Buffer> {
  return pdfToBuffer((doc) => {
    doc.fontSize(16).fillColor("#1d2f69").text("Plan de Passation des Marchés", { align: "left" });
    doc.fontSize(9).fillColor("#888").text("Exercice budgétaire 2026 — synthèse au 15/07/2026");
    doc.moveDown();

    for (const m of markets) {
      const p = marketProgress(m.steps);
      doc.fontSize(12).fillColor("#244fd1").text(`${m.reference} — ${m.intitule}`);
      doc.fontSize(9).fillColor("#333").text(
        `${label(NATURE_LABELS, m.nature)} · ${label(PROCEDURE_LABELS, m.procedureType)} · ${label(MARKET_STATUS_LABELS, m.status)} · Budget ${formatFC(m.budgetAmountFC)} · Exécution ${p.tauxExecution}% · Écart moyen ${p.retardMoyen == null ? "—" : humanDelay(p.retardMoyen)}`,
      );

      if (single) {
        doc.moveDown(0.3);
        for (const s of m.steps) {
          if (isPrequalPhase(s.phaseName)) continue; // pré-qualification masquée
          if (s.stepKind === "MONTANT") {
            doc.fontSize(8).fillColor("#555").text(`   • ${s.stepName} — prévu ${s.plannedAmountFC != null ? formatFC(s.plannedAmountFC) : "—"} / réel ${s.actualAmountFC != null ? formatFC(s.actualAmountFC) : "—"}`);
          } else {
            const e = ecartJours(s);
            doc.fontSize(8).fillColor("#555").text(`   • ${s.stepName} — prévu ${formatDate(s.plannedDate)} / réalisé ${formatDate(s.actualDate)} ${e == null ? "" : `(${humanDelay(e)})`}`);
          }
        }
      }
      doc.moveDown(0.6);
      if (doc.y > 760) doc.addPage();
    }
  });
}

/* ----------------------------------------------------------- Journal Excel */
type LogRow = { createdAt: Date; userName: string; action: string; module: string; detail: string | null };
export async function buildJournalExcel(logs: LogRow[]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Journal d'audit");
  ws.columns = [
    { header: "Date & heure", key: "d", width: 20 },
    { header: "Utilisateur", key: "u", width: 26 },
    { header: "Action", key: "a", width: 14 },
    { header: "Module", key: "m", width: 16 },
    { header: "Détail", key: "det", width: 70 },
  ];
  ws.getRow(1).font = { bold: true };
  for (const l of logs) {
    ws.addRow({ d: l.createdAt.toLocaleString("fr-FR", { timeZone: "UTC" }), u: l.userName, a: l.action, m: l.module, det: l.detail ?? "" });
  }
  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

/* --------------------------------------------- PDF fiche Tiers (Module 8) */
export type ExportTier = {
  denomination: string;
  supplierName: string | null;
  riskScore: number | null;
  riskLevel: string | null;
  decision: string | null;
  recommendation: string | null;
  mitigation: string | null;
  rubrics: { rubricKey: string; weightPct: number; riskScore: number; justification: string | null }[];
  controls: { controlKey: string; triggered: boolean; computed: boolean }[];
  docs: { ok: number; expired: number; missing: number; total: number };
  answers: { questionKey: string; answer: string }[];
};

export function buildTiersPdf(t: ExportTier): Promise<Buffer> {
  return pdfToBuffer((doc) => {
    doc.fontSize(9).fillColor("#0d9488").text("PROBITECH · FONAREV", { align: "right" });
    doc.fontSize(17).fillColor("#134e4a").text("Fiche de due diligence — Tiers", { align: "left" });
    doc.moveDown(0.2);
    doc.fontSize(13).fillColor("#111").text(t.denomination);
    doc.fontSize(9).fillColor("#666").text(
      `${t.supplierName ? `Fournisseur lié : ${t.supplierName} · ` : ""}Édité le ${formatDate(new Date())}`,
    );
    doc.moveDown(0.6);

    doc.fontSize(11).fillColor("#0d9488").text("Score de risque");
    doc.fontSize(22).fillColor("#111").text(`${t.riskScore != null ? Math.round(t.riskScore) : "—"} / 100`);
    doc.fontSize(10).fillColor("#333").text(`Niveau : ${label(RISK_LEVEL_LABELS, t.riskLevel)}   ·   Décision : ${label(DECISION_LABELS, t.decision)}`);
    if (t.recommendation) doc.fontSize(9).fillColor("#555").text(`Recommandation : ${t.recommendation}`);
    if (t.mitigation) doc.fontSize(9).fillColor("#555").text(`Mesures : ${t.mitigation}`);
    doc.moveDown(0.6);

    doc.fontSize(11).fillColor("#0d9488").text("Rubriques pondérées (8.6)");
    doc.moveDown(0.2);
    for (const r of t.rubrics) {
      doc.fontSize(9).fillColor("#333").text(`   • ${label(RUBRIC_LABELS, r.rubricKey)}  (${r.weightPct}%)  —  risque ${Math.round(r.riskScore)}/100`);
    }
    doc.moveDown(0.5);

    doc.fontSize(11).fillColor("#0d9488").text("Points de contrôle interne");
    doc.moveDown(0.2);
    for (const c of t.controls) {
      doc.fontSize(9).fillColor(c.triggered ? "#b91c1c" : "#15803d")
        .text(`   ${c.controlKey}  ${c.triggered ? "Déclenché" : "Conforme"}${c.computed ? "" : " (manuel)"}  —  ${label(CONTROL_LABELS, c.controlKey)}`);
    }
    doc.moveDown(0.5);

    doc.fontSize(11).fillColor("#0d9488").text("Collecte documentaire");
    doc.fontSize(9).fillColor("#333").text(`   ${t.docs.ok}/${t.docs.total} conformes · ${t.docs.expired} expirées · ${t.docs.missing} manquantes`);
    doc.moveDown(0.4);
    doc.fontSize(11).fillColor("#0d9488").text("Questionnaire de due diligence");
    for (const a of t.answers) {
      const risky = a.answer === (DD_RISKY_ANSWER as Record<string, string>)[a.questionKey];
      doc.fontSize(9).fillColor(risky ? "#b91c1c" : "#333")
        .text(`   • ${label(DD_QUESTION_LABELS, a.questionKey)}  →  ${label(ANSWER_LABELS, a.answer)}`);
    }

    doc.moveDown(1);
    doc.fontSize(8).fillColor("#999").text("Document généré par Probitech — Module 8 Screening & Due Diligence. Données de démonstration.", { align: "center" });
  });
}
