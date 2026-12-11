import type { AutomationTool, LocalizedText } from "./projects";

export type AutomationToolInfo = { id: AutomationTool; name: string; color: string; blurb: LocalizedText };

/** Display order of the columns. A tool only appears once it has at least one real case. */
export const AUTOMATION_TOOLS: AutomationToolInfo[] = [
  {
    id: "n8n",
    name: "n8n",
    color: "#EA4B71",
    blurb: {
      en: "Self-hosted flows with branching, retries with backoff, a Postgres log of every step, and human approval before anything external happens.",
      es: "Flujos autoalojados con ramas, reintentos con backoff, un log en Postgres de cada paso y aprobación humana antes de cualquier acción externa.",
    },
  },
  {
    id: "make",
    name: "Make",
    color: "#6D00CC",
    blurb: {
      en: "Visual scenarios for multi-app integrations.",
      es: "Escenarios visuales para integraciones entre varias apps.",
    },
  },
  {
    id: "zapier",
    name: "Zapier",
    color: "#FF4F00",
    blurb: {
      en: "Fast integrations for inbox and CRM routing.",
      es: "Integraciones rápidas para el inbox y el enrutamiento al CRM.",
    },
  },
];

/** Groups automation projects by tool, in AUTOMATION_TOOLS order, skipping tools with no entries. */
export function groupByTool<T extends { tool?: AutomationTool }>(items: T[]): { tool: AutomationToolInfo; items: T[] }[] {
  return AUTOMATION_TOOLS.map((tool) => ({ tool, items: items.filter((i) => i.tool === tool.id) })).filter((g) => g.items.length > 0);
}
