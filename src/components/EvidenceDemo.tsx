"use client";

import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { CLAIMS, DOCUMENT_LINES, EVIDENCE_COPY, claimStatus, type ClaimStatus } from "@/lib/evidence-demo";

const STATUS_STYLE: Record<ClaimStatus, { text: string; bar: string; dot: string }> = {
  verified: { text: "text-success", bar: "bg-success", dot: "bg-success" },
  review: { text: "text-gold", bar: "bg-gold", dot: "bg-gold" },
  unverified: { text: "text-danger", bar: "bg-danger", dot: "bg-danger" },
};

/** The site's promise made tangible: pick a claim, see the cited line, its confidence, and whether a person is needed. */
export function EvidenceDemo() {
  const { locale } = useLocale();
  const [activeId, setActiveId] = useState(CLAIMS[0].id);
  const claim = CLAIMS.find((c) => c.id === activeId) ?? CLAIMS[0];
  const status = claimStatus(claim);
  const style = STATUS_STYLE[status];

  return (
    <section aria-labelledby="evidence-title" className="glow-card p-5 text-left sm:p-7">
      <span className="section-eyebrow text-aurora">{EVIDENCE_COPY.eyebrow[locale]}</span>
      <h2 id="evidence-title" className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        {EVIDENCE_COPY.title[locale]}
      </h2>

      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_1.15fr]">
        <ul className="space-y-2" role="listbox" aria-label={EVIDENCE_COPY.title[locale]}>
          {CLAIMS.map((c) => {
            const s = claimStatus(c);
            const selected = c.id === claim.id;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => setActiveId(c.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selected ? "border-accent bg-accent/10" : "border-border hover:border-accent/60"
                  }`}
                >
                  <span>
                    <span className="block text-xs text-muted">{c.label[locale]}</span>
                    <span className="block text-sm font-medium text-foreground">{c.value[locale]}</span>
                  </span>
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_STYLE[s].dot}`} aria-hidden="true" />
                  <span className="sr-only">{EVIDENCE_COPY.status[s][locale]}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="rounded-lg border border-border bg-surface/80 p-4" aria-live="polite">
          <p className="text-xs uppercase tracking-[0.12em] text-muted">{EVIDENCE_COPY.source[locale]}</p>
          <ol className="mt-2 space-y-1 font-mono text-[13px] leading-relaxed">
            {DOCUMENT_LINES.map((line, i) => {
              const cited = claim.line === i;
              return (
                <li
                  key={i}
                  className={`rounded px-2 py-0.5 ${cited ? "bg-accent/15 text-foreground" : "text-muted"}`}
                  aria-current={cited ? "true" : undefined}
                >
                  {line[locale]}
                </li>
              );
            })}
          </ol>

          <div className="mt-4 flex items-center justify-between gap-3 text-sm">
            <span className={`font-medium ${style.text}`}>{EVIDENCE_COPY.status[status][locale]}</span>
            <span className="text-muted">
              {EVIDENCE_COPY.confidence[locale]} {claim.confidence}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border" aria-hidden="true">
            <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${claim.confidence}%` }} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {claim.note ? claim.note[locale] : EVIDENCE_COPY.verifiedNote[locale]}
          </p>
        </div>
      </div>

      <p className="mt-4 text-xs text-muted">{EVIDENCE_COPY.illustrative[locale]}</p>
    </section>
  );
}
