"use client";

import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check } from "@phosphor-icons/react";
import { useLocale } from "@/components/LocaleProvider";
import { KindChip } from "@/components/n8n/KindChip";
import { N8nBook } from "@/components/n8n/N8nBook";
import { N8nCta } from "@/components/n8n/N8nCta";
import { fill, n8n, neighbors, ui, type N8nSystem } from "@/data/n8n-catalog";

/** /n8n/[slug]: one system, with who decides each step, what is inside n8n, what is still to wire up and real captures. */
export function N8nSystemPage({ system: s }: { system: N8nSystem }) {
  const { locale } = useLocale();
  const u = (key: string) => ui(key, locale);
  const { prev, next } = neighbors(s.slug);
  const facts = n8n.ui.facts;
  const ONE = { nodes: { en: "node", es: "nodo" }, decisions: { en: "decision", es: "decisión" } };
  const word = (key: "nodes" | "decisions", n: number) => (n === 1 ? ONE[key][locale] : facts[key][locale]);

  return (
    <article className="mx-auto max-w-5xl px-6 pt-32 pb-24 sm:pt-40">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/n8n" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent">
          <ArrowLeft size={14} aria-hidden="true" />
          {u("allSystems")}
        </Link>
        <N8nBook compact />
      </div>

      <header className="mt-10 flex flex-col items-center text-center">
        <span className="section-eyebrow text-aurora">{s.name}</span>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl">{s.problem[locale]}</h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{s.pitch[locale]}</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          {s.results.map((r) => (
            <li key={r.label.en} className="rounded-2xl border border-border bg-surface/70 px-5 py-3 text-left">
              <span className="block text-2xl font-semibold tracking-tight text-foreground tabular-nums">{r.value}</span>
              <span className="block max-w-[15rem] text-sm leading-snug text-muted">{r.label[locale]}</span>
            </li>
          ))}
        </ul>
        {s.footnote && <p className="mt-4 max-w-xl text-sm text-muted">{s.footnote[locale]}</p>}
      </header>

      <section aria-labelledby="sys-how" className="mt-20">
        <span className="section-eyebrow text-aurora">{u("howLabel")}</span>
        <h2 id="sys-how" className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {fill(u("stepsHeadline"), { n: s.flow.length })}
        </h2>
        <ol
          className="mt-8 grid gap-5 md:grid-cols-2 lg:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]"
          style={{ "--n": s.flow.length } as CSSProperties}
        >
          {s.flow.map((step, i) => (
            <li key={step.title.en} className="relative flex flex-col gap-2 rounded-2xl border border-border bg-surface/70 p-4">
              <span className="text-xs font-semibold text-muted" aria-hidden="true">{i + 1}</span>
              <div className="flex flex-wrap gap-1">
                {step.kinds.map((k) => (
                  <KindChip key={k} kind={k} label={n8n.ui.kinds[k][locale]} />
                ))}
              </div>
              <h3 className="text-base font-semibold leading-snug text-foreground">{step.title[locale]}</h3>
              <p className="text-sm leading-relaxed text-muted">{step.text[locale]}</p>
              {i < s.flow.length - 1 && (
                <ArrowRight size={14} aria-hidden="true" className="absolute -right-4 top-1/2 hidden -translate-y-1/2 text-border lg:block" />
              )}
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-20 grid gap-10 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="sys-inside">
          <span className="section-eyebrow text-aurora">{u("insideLabel")}</span>
          <h2 id="sys-inside" className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {s.workflows.length} {s.workflows.length > 1 ? u("workflowsWord") : u("workflowWord")}
          </h2>
          <ul className="mt-6 space-y-3">
            {s.workflows.map((w) => (
              <li key={w.name} className="rounded-2xl border border-border bg-surface/70 px-5 py-4">
                <h3 className="text-base font-semibold text-foreground">{w.name}</h3>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  <span><b className="font-semibold text-foreground tabular-nums">{w.nodes}</b> {word("nodes", w.nodes)}</span>
                  <span><b className="font-semibold text-foreground tabular-nums">{w.postgres}</b> {facts.postgres[locale]}</span>
                  <span><b className="font-semibold text-foreground tabular-nums">{w.code}</b> {facts.code[locale]}</span>
                  <span><b className="font-semibold text-foreground tabular-nums">{w.decisions}</b> {word("decisions", w.decisions)}</span>
                  <span><b className="font-semibold text-foreground tabular-nums">{w.email}</b> {facts.email[locale]}</span>
                </p>
                <p className="mt-1 text-xs text-muted">
                  {facts.startsFrom[locale]} <code className="rounded bg-wash px-1.5 py-0.5 text-foreground/80">{w.triggers.join(" · ")}</code>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-border bg-surface/70 p-6">
            <h2 className="text-lg font-semibold text-foreground">{u("safeguards")}</h2>
            <ul className="mt-4 space-y-3">
              {s.guards.map((g) => (
                <li key={g.en} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                  <Check size={16} aria-hidden="true" className="mt-1 shrink-0 text-success" />
                  {g[locale]}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border border-border bg-surface/70 p-6">
            <h2 className="text-lg font-semibold text-foreground">{u("stillToWire")}</h2>
            <ul className="mt-4 space-y-3">
              {s.live.map((g) => (
                <li key={g.en} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                  <ArrowRight size={16} aria-hidden="true" className="mt-1 shrink-0 text-gold" />
                  {g[locale]}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <section aria-labelledby="sys-shots" className="mt-20">
        <div className="flex flex-col items-center text-center">
          <span className="section-eyebrow text-aurora">{u("capturesLabel")}</span>
          <h2 id="sys-shots" className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{u("capturesHeadline")}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{u("capturesLead")}</p>
        </div>
        <div className="mt-8 space-y-8">
          {s.images.map((im) => (
            <figure key={im.file}>
              <a
                href={`/n8n/${im.file}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-accent/60"
              >
                <Image
                  src={`/n8n/${im.file}`}
                  alt={fill(u(im.kind === "canvas" ? "altCanvas" : "altExec"), { w: im.workflow })}
                  width={1600}
                  height={900}
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  className="h-auto w-full"
                />
              </a>
              <figcaption className="mt-2 text-center text-sm text-muted">
                {fill(u(im.kind === "canvas" ? "captionCanvas" : "captionExec"), { w: im.workflow })}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <N8nCta />

      <nav aria-label={u("allSystems")} className="mt-12 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
        <Link href={`/n8n/${prev.slug}`} className="group rounded-2xl border border-border p-4 transition-colors hover:border-accent">
          <span className="flex items-center gap-2 text-xs text-muted">
            <ArrowLeft size={12} aria-hidden="true" />
            {u("prev")}
          </span>
          <span className="mt-1 block text-sm font-medium text-foreground group-hover:text-accent">{prev.name}</span>
        </Link>
        <Link href={`/n8n/${next.slug}`} className="group rounded-2xl border border-border p-4 text-right transition-colors hover:border-accent">
          <span className="flex items-center justify-end gap-2 text-xs text-muted">
            {u("next")}
            <ArrowRight size={12} aria-hidden="true" />
          </span>
          <span className="mt-1 block text-sm font-medium text-foreground group-hover:text-accent">{next.name}</span>
        </Link>
      </nav>

      <p className="mt-10 text-center text-sm text-muted">{u("footnote")}</p>
    </article>
  );
}
