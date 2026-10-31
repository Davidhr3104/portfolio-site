"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { ui } from "@/data/n8n-catalog";
import type { Project } from "@/data/projects";
import { groupByTool } from "@/data/automation-tools";
import { useLocale } from "@/components/LocaleProvider";
import { PROJECT_IMAGE_BLUR_DATA_URL } from "@/lib/image-placeholder";

/** Automation cases grouped by tool, inside Selected Work. A tool shows only once it has a real case. */
export function AutomationsBlock({ items, onOpen }: { items: Project[]; onOpen: (slug: string) => void }) {
  const { locale, t } = useLocale();
  const groups = groupByTool(items);
  if (groups.length === 0) return null;

  return (
    <section aria-labelledby="automations-block" className="mt-12">
      <span className="section-eyebrow text-aurora">{t.automations.label}</span>
      <h3 id="automations-block" className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {t.automations.headline}
      </h3>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">{t.automations.description}</p>
      <Link href="/n8n" className="btn-primary mt-5 inline-flex px-6 py-3">
        {ui("catalogCta", locale)}
        <ArrowUpRight size={15} aria-hidden="true" />
      </Link>

      <div className="mt-8 space-y-10">
        {groups.map(({ tool, items: toolItems }) => (
          <div key={tool.id} aria-labelledby={`automations-${tool.id}`}>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-border pb-3">
              <h4 id={`automations-${tool.id}`} className="flex items-center gap-2.5 text-lg font-semibold text-foreground">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tool.color }} aria-hidden="true" />
                {tool.name}
              </h4>
              <p className="max-w-3xl text-sm text-muted">{tool.blurb[locale]}</p>
            </div>

            <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {toolItems.map((item) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    onClick={() => onOpen(item.slug)}
                    aria-label={t.projects.openCaseAria(item.title[locale])}
                    className="glow-card group flex h-full w-full cursor-pointer flex-col text-left outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <div className="relative aspect-4/3 w-full border-b border-border bg-wash">
                      <Image
                        src={`/projects/${item.image}`}
                        alt={item.imageAlt[locale]}
                        fill
                        sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 100vw"
                        placeholder="blur"
                        blurDataURL={PROJECT_IMAGE_BLUR_DATA_URL}
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium" style={{ color: tool.color }}>
                          {item.index}
                        </span>
                        <ArrowUpRight size={16} aria-hidden="true" className="text-muted transition-colors group-hover:text-accent" />
                      </div>
                      <h5 className="mt-2 text-lg font-semibold leading-snug text-foreground">{item.title[locale]}</h5>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{item.description[locale]}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
