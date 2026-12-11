import type { Kind } from "@/data/n8n-catalog";

const STYLE: Record<Kind, string> = {
  code: "border-border bg-wash text-foreground/75",
  ai: "border-accent/40 bg-accent/10 text-accent",
  person: "border-gold/40 bg-gold/10 text-gold",
};

/** Who decides a step. Always text + dot, never color alone. */
export function KindChip({ kind, label }: { kind: Kind; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.08em] whitespace-nowrap ${STYLE[kind]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}
