import type { ComponentType, CSSProperties } from "react";
import {
  SiAnthropic,
  SiClaude,
  SiClaudecode,
  SiN8N,
  SiMake,
  SiZapier,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiNodedotjs,
  SiSupabase,
  SiGithub,
  SiVercel,
  SiHubspot,
  SiNotion,
  SiGoogle,
  SiDocker,
  SiAirtable,
  SiZendesk,
  SiCursor,
  SiQwen,
  SiAsana,
} from "react-icons/si";
import { TbBrandOpenai } from "react-icons/tb";
import {
  Database,
  Stack as StackIcon,
  Sliders,
  Plugs,
  Lightning,
} from "@phosphor-icons/react";
import { GoHighLevel } from "@/components/icons/GoHighLevel";
import { Antigravity } from "@/components/icons/Antigravity";
import { Grok } from "@/components/icons/Grok";
import { Higgsfield } from "@/components/icons/Higgsfield";
import { SlackLogo } from "@/components/icons/Slack";
import { GeminiLogo } from "@/components/icons/Gemini";
import { PythonLogo } from "@/components/icons/Python";

type StackIconComponent = ComponentType<{
  size?: number;
  className?: string;
  style?: CSSProperties;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export type StackItem = { label: string; icon?: StackIconComponent; color?: string };

export const stackCategories: { label: string; items: StackItem[] }[] = [
  {
    label: "AI",
    items: [
      { label: "Claude / Anthropic API", icon: SiAnthropic, color: "#D97757" },
      { label: "Claude Code", icon: SiClaudecode, color: "#D97757" },
      { label: "OpenAI", icon: TbBrandOpenai, color: "#10A37F" },
      { label: "Gemini", icon: GeminiLogo },
      { label: "Claude Cowork", icon: SiClaude, color: "#D97757" },
      { label: "Grok Bots", icon: Grok },
      { label: "Higgsfield AI", icon: Higgsfield },
      { label: "Cursor", icon: SiCursor, color: "#FFFFFF" },
      { label: "Antigravity", icon: Antigravity },
      { label: "Qwen", icon: SiQwen, color: "#6A3AF5" },
      { label: "RAG pipelines", icon: Database },
      { label: "Embeddings (Voyage AI)", icon: StackIcon },
      { label: "Prompt design & evaluation", icon: Sliders },
    ],
  },
  {
    label: "Automation",
    items: [
      { label: "n8n", icon: SiN8N, color: "#EA4B71" },
      { label: "Make", icon: SiMake, color: "#6D00CC" },
      { label: "Zapier", icon: SiZapier, color: "#FF4F00" },
      { label: "Model Context Protocol (MCP)", icon: Plugs },
      { label: "Webhooks & scheduled jobs", icon: Lightning },
    ],
  },
  {
    label: "Full-Stack",
    items: [
      { label: "Next.js / React", icon: SiNextdotjs, color: "#FFFFFF" },
      { label: "TypeScript", icon: SiTypescript, color: "#3178C6" },
      { label: "Python", icon: PythonLogo },
      { label: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
      { label: "HTML", icon: SiHtml5, color: "#E34F26" },
      { label: "CSS", icon: SiCss, color: "#1572B6" },
      { label: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
      { label: "Supabase", icon: SiSupabase, color: "#3FCF8E" },
      { label: "GitHub", icon: SiGithub, color: "#FFFFFF" },
      { label: "Vercel", icon: SiVercel, color: "#FFFFFF" },
      { label: "Docker", icon: SiDocker, color: "#2496ED" },
    ],
  },
  {
    label: "CRM & Productivity",
    items: [
      { label: "HubSpot", icon: SiHubspot, color: "#FF7A59" },
      { label: "GoHighLevel", icon: GoHighLevel, color: "#FFFFFF" },
      { label: "Notion", icon: SiNotion, color: "#FFFFFF" },
      { label: "Slack", icon: SlackLogo },
      { label: "Asana", icon: SiAsana, color: "#F06A6A" },
      { label: "Google Workspace", icon: SiGoogle, color: "#4285F4" },
      { label: "Airtable", icon: SiAirtable, color: "#FFBF00" },
      { label: "Zendesk", icon: SiZendesk, color: "#03363D" },
    ],
  },
];

export const stackItemsWithIcon: Required<StackItem>[] = stackCategories
  .flatMap((c) => c.items)
  .filter((item): item is Required<StackItem> => Boolean(item.icon));
