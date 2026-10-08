"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react";
import { PROBLEM_TYPES, type Project, type ProblemType } from "@/data/projects";
import { CaseModal } from "@/components/CaseModal";
import { useLocale } from "@/components/LocaleProvider";
import { PROJECT_IMAGE_BLUR_DATA_URL } from "@/lib/image-placeholder";

export type Item = Project & { hasImage: boolean };

const filterPillClass = (active: boolean) =>
  `glossy-pill px-3.5 py-1.5 text-xs outline-hidden ${active ? "glossy-pill--active" : ""}`;

export function ProjectsGrid({ projects }: { projects: Item[] }) {
  const { locale, t } = useLocale();
  const [activeFilter, setActiveFilter] = useState<ProblemType | null>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const visible = activeFilter
    ? projects.filter((p) => p.problemTypes.includes(activeFilter))
    : projects;
  const openProject = projects.find((p) => p.slug === openSlug) ?? null;

  return (
    <div role="region" aria-label={t.projects.carouselAria}>
      <div className="mx-auto max-w-2xl text-center">
        <span className="section-eyebrow text-aurora">{t.projects.label}</span>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {t.projects.headline}
        </h2>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setActiveFilter(null)}
          aria-pressed={activeFilter === null}
          className={filterPillClass(activeFilter === null)}
        >
          {t.projects.filterAll}
        </button>
        {PROBLEM_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setActiveFilter(type)}
            aria-pressed={activeFilter === type}
            className={filterPillClass(activeFilter === type)}
          >
            {t.projects.problemTypeLabels[type]}
          </button>
        ))}
      </div>

      <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => (
          <li key={project.slug}>
            <button
              type="button"
              onClick={() => setOpenSlug(project.slug)}
              aria-label={t.projects.openCaseAria(project.title[locale])}
              className="glow-card group flex h-full w-full cursor-pointer flex-col text-left outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="relative aspect-16/10 w-full border-b border-border bg-wash">
                {project.hasImage ? (
                  <Image
                    src={`/projects/${project.image}`}
                    alt={project.imageAlt[locale]}
                    fill
                    sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 100vw"
                    placeholder="blur"
                    blurDataURL={PROJECT_IMAGE_BLUR_DATA_URL}
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-muted">
                    {t.projects.screenshotPlaceholder}
                  </div>
                )}
              </div>
              <div className="relative flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-accent">{project.index}</span>
                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="text-muted transition-colors group-hover:text-accent"
                  />
                </div>
                <h3 className="mt-2 text-lg font-semibold leading-snug text-foreground">
                  {project.title[locale]}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                  {project.description[locale]}
                </p>
                <ul className="mt-4 flex flex-wrap gap-1.5 pt-1">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-border px-2.5 py-0.5 text-xs text-foreground/70"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <CaseModal project={openProject} onClose={() => setOpenSlug(null)} />
    </div>
  );
}
