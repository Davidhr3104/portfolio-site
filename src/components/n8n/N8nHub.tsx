"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Bell, ChartBar, Info, ListBullets, Repeat, ShieldCheck, UserCheck, Check } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { useLocale } from "@/components/LocaleProvider";
import { Reveal } from "@/components/Reveal";
import { KindChip } from "@/components/n8n/KindChip";
import { N8nBook } from "@/components/n8n/N8nBook";
import { N8nCta } from "@/components/n8n/N8nCta";
import { n8n, ui, type Kind } from "@/data/n8n-catalog";

const PRINCIPLE_ICON: Record<string, Icon> = { user: UserCheck, repeat: Repeat, shield: ShieldCheck, list: ListBullets, chart: ChartBar, bell: Bell };
const firstSentence = (text: string) => `${text.split(". ")[0].replace(/\.$/, "")}.`;

/** /n8n: the six automation systems, by business problem, in the same visual language as the rest of the portfolio. */
export function N8nHub() {
  const { locale } = useLocale();
  const u = (key: string) => ui(key, locale);
  const [before, key, after] = n8n.ui.h1[locale];
  const stats = [n8n.stats.systems, n8n.stats.workflows, n8n.stats.unitTests, 0];

  return (
    <div className="mx-auto max-w-6xl px-6 pt-32 pb-24 sm:pt-40">
      <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent">
        <ArrowLeft size={14} aria-hidden="true" />
        {u("portfolio")}
      </Link>

      <header className="mt-10 flex flex-col items-center text-center">
        <span className="section-eyebrow text-aurora">{u("eyebrow")}</span>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-6xl">
          {before}
          <span className="text-aurora">{key}</span>
          {after}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{u("lead")}</p>
        <div className="mt-8">
          <N8nBook />
        </div>
        <div className="mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-border bg-surface/70 p-4 text-left text-sm leading-relaxed text-foreground/80">
          <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
          <p>{u("notice")}</p>
        </div>
      </header>

      <ul className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((value, i) => (
          <li key={i} className="rounded-2xl border border-border bg-surface/70 p-5">
            <span className="block text-3xl font-semibold tracking-tight text-foreground tabular-nums sm:text-4xl">{value}</span>
            <span className="mt-2 block text-sm leading-snug text-muted">{n8n.ui.stats[i][locale]}</span>
          </li>
        ))}
      </ul>

      <section aria-labelledby="n8n-choose" className="mt-24">
        <div className="flex flex-col items-center text-center">
          <span className="section-eyebrow text-aurora">{u("chooseLabel")}</span>
          <h2 id="n8n-choose" className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {u("chooseHeadline")}
          </h2>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-foreground/80">
            {(["code", "ai", "person"] as Kind[]).map((k) => (
              <li key={k} className="flex items-center gap-3">
                <KindChip kind={k} label={n8n.ui.kinds[k][locale]} />
                {n8n.ui.legend[k][locale]}
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {n8n.systems.map((s, i) => (
            <li key={s.slug}>
              <Reveal className="h-full">
                <Link
                  href={`/n8n/${s.slug}`}
                  className="glow-card group flex h-full flex-col outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <div className="relative aspect-4/3 w-full border-b border-border bg-wash">
                    <Image
                      src={`/n8n/${s.cover}`}
                      alt={s.problem[locale]}
                      fill
                      sizes="(min-width: 1024px) 360px, (min-width: 768px) 45vw, 100vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-xs font-medium tracking-[0.12em] text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-foreground">{s.problem[locale]}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{firstSentence(s.pitch[locale])}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-sm text-muted">
                      <span>
                        <b className="font-semibold text-foreground tabular-nums">{s.workflows.length}</b> {s.workflows.length > 1 ? u("workflowsWord") : u("workflowWord")}
                      </span>
                      <span>
                        <b className="font-semibold text-foreground tabular-nums">{s.nodes}</b> {u("nodes")}
                      </span>
                      <span className="font-medium text-accent transition-colors group-hover:text-foreground">{u("cardCta")} →</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="n8n-inbox" className="mt-16">
        <div className="glow-card flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-2xl">
            <span className="section-eyebrow text-aurora">{u("inboxLabel")}</span>
            <h2 id="n8n-inbox" className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
              {u("inboxHeadline")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{u("inboxText")}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:items-end">
            <Link href="/projects/ceo-inbox" className="btn-primary px-5 py-2.5 text-sm">
              {u("inboxCaseCta")}
            </Link>
            <Link href="/n8n/ai-support-ops" className="text-sm text-muted underline-offset-4 transition-colors hover:text-accent hover:underline">
              {u("inboxSystemCta")}
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="n8n-principles" className="mt-24">
        <div className="flex flex-col items-center text-center">
          <span className="section-eyebrow text-aurora">{u("principlesLabel")}</span>
          <h2 id="n8n-principles" className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {u("principlesHeadline")}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{u("principlesLead")}</p>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {n8n.principles.map((p) => {
            const PIcon = PRINCIPLE_ICON[p.icon];
            return (
              <li key={p.title.en} className="rounded-2xl border border-border bg-surface/70 p-6">
                {PIcon && <PIcon size={24} aria-hidden="true" className="text-accent" />}
                <h3 className="mt-3 text-base font-semibold text-foreground">{p.title[locale]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.text[locale]}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="n8n-reliability" className="mt-24">
        <div className="flex flex-col items-center text-center">
          <span className="section-eyebrow text-aurora">{u("reliabilityLabel")}</span>
          <h2 id="n8n-reliability" className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {u("reliabilityHeadline")}
          </h2>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-[3fr_2fr]">
          <ul className="space-y-4">
            {n8n.ui.reliability.map((item) => (
              <li key={item.en} className="flex gap-3 text-sm leading-relaxed text-foreground/85 sm:text-base">
                <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-success" />
                {item[locale]}
              </li>
            ))}
          </ul>
          <div className="rounded-2xl border border-border bg-surface/70 p-6">
            <h3 className="text-base font-semibold text-foreground">{u("verifiedTitle")}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{u("verifiedText")}</p>
          </div>
        </div>
      </section>

      <N8nCta />

      <p className="mt-10 text-center text-sm text-muted">{u("footnote")}</p>
    </div>
  );
}
