import type { LocalizedText } from "@/data/projects";

export type ClaimStatus = "verified" | "review" | "unverified";

/** Below this, a person looks at it. A product choice, not a model property. */
export const REVIEW_BELOW = 90;

export type ClaimInput = { confidence: number; line: number | null; conflicting: boolean };

/** Deterministic: no model decides whether a claim needs a human. */
export function claimStatus(c: ClaimInput): ClaimStatus {
  if (c.line === null || c.conflicting) return "unverified";
  return c.confidence >= REVIEW_BELOW ? "verified" : "review";
}

/** An invented invoice. The demo says so on screen; none of this is client data. */
export const DOCUMENT_LINES: LocalizedText[] = [
  { en: "INVOICE #4471 · Brightline Parts", es: "FACTURA #4471 · Brightline Parts" },
  { en: "Total due: $1,842.50", es: "Total a pagar: $1,842.50" },
  { en: "Payment terms: net 30", es: "Condiciones de pago: 30 días netos" },
  { en: "Vendor: Brightline Parts LLC", es: "Proveedor: Brightline Parts LLC" },
  { en: "Due: 03/04/2026", es: "Vence: 03/04/2026" },
];

export type Claim = {
  id: string;
  label: LocalizedText;
  value: LocalizedText;
  confidence: number;
  line: number | null;
  conflicting: boolean;
  note?: LocalizedText;
};

export const CLAIMS: Claim[] = [
  {
    id: "total",
    label: { en: "Total", es: "Total" },
    value: { en: "$1,842.50", es: "$1,842.50" },
    confidence: 97,
    line: 1,
    conflicting: false,
  },
  {
    id: "terms",
    label: { en: "Payment terms", es: "Condiciones de pago" },
    value: { en: "Net 30", es: "30 días netos" },
    confidence: 92,
    line: 2,
    conflicting: false,
  },
  {
    id: "vendor",
    label: { en: "Vendor tax ID", es: "ID fiscal del proveedor" },
    value: { en: "Not in the document", es: "No aparece en el documento" },
    confidence: 78,
    line: 3,
    conflicting: false,
    note: {
      en: "The vendor name is there, but no tax ID appears anywhere. A person confirms it.",
      es: "El nombre del proveedor está, pero no aparece ningún ID fiscal. Una persona lo confirma.",
    },
  },
  {
    id: "due",
    label: { en: "Due date", es: "Fecha de vencimiento" },
    value: { en: "2026-03-04 or 2026-04-03?", es: "¿2026-03-04 o 2026-04-03?" },
    confidence: 54,
    line: 4,
    conflicting: true,
    note: {
      en: "03/04 reads two ways. Helix marks it unverified instead of guessing.",
      es: "03/04 se lee de dos formas. Helix lo marca como no verificado en vez de adivinar.",
    },
  },
];

export const EVIDENCE_COPY = {
  eyebrow: { en: "How I show my work", es: "Cómo muestro mi trabajo" },
  title: { en: "Click a claim. See the evidence.", es: "Haz clic en una afirmación. Mira la evidencia." },
  illustrative: { en: "Illustrative example with invented data", es: "Ejemplo ilustrativo con datos inventados" },
  source: { en: "Cited source", es: "Fuente citada" },
  confidence: { en: "Confidence", es: "Confianza" },
  status: {
    verified: { en: "Verified", es: "Verificado" },
    review: { en: "Needs review", es: "Requiere revisión" },
    unverified: { en: "Unverified: held for a person", es: "No verificado: en espera de una persona" },
  } satisfies Record<ClaimStatus, LocalizedText>,
  verifiedNote: { en: "Cited and consistent. No human needed.", es: "Citado y consistente. No hace falta una persona." },
} as const;
