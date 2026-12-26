"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react";
import { PROBLEM_TYPES, type Project, type ProblemType } from "@/data/projects";
import { CaseModal } from "@/components/CaseModal";
import { AutomationsBlock } from "@/components/AutomationsBlock";
import { HelixShowcase } from "@/components/HelixShowcase";
import { useWorldLive } from "@/components/helix-world";
import { HELIX_WORK_SLUGS } from "@/lib/world/helix-stage";
import { AUTOMATION_TOOLS } from "@/data/automation-tools";
import { useLocale } from "@/components/LocaleProvider";
import { PROJECT_IMAGE_BLUR_DATA_URL } from "@/lib/image-placeholder";

export type Item = Project & { hasImage: boolean };

type Filter = ProblemType | "helix" | "automations";

const filterPillClass = (active: boolean) =>
  `glossy-pill px-3.5 py-1.5 text-xs outline-hidden ${active ? "glossy-pill--active" : ""}`;

export function ProjectsGrid({ projects }: { projects: Item[] }) {
  const { locale, t } = useLocale();
  const [activeFilter, setActiveFilter] = useState<Filter | null>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const live = useWorldLive();
  // With the avatars running, the desks show one at a time, in the avatars' order.
  const showcase = HELIX_WORK_SLUGS.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []);
  const viewAll = () => {
    setActiveFilter("helix");
    document.getElementById("projects")?.scrollIntoView();
  };
  // The Helix family is the desks (slugs starting with helix-).
  const isHelix = (p: Item) => p.slug.startsWith("helix-");
  // Automation cases (n8n, Make, Zapier) are the ones that name a tool.
  const isAuto = (p: Item) => Boolean(p.tool);
  const visible = !activeFilter
    ? projects
    : activeFilter === "helix"
      ? projects.filter(isHelix)
      : activeFilter === "automations"
        ? projects.filter(isAuto)
        : projects.filter((p) => p.problemTypes.includes(activeFilter));
  // With no filter, the Helix desks lead as one flagship block and the grid below holds the rest.
  // The Hub is not a desk but it leads the same block: it is the front door of the family.
  const isDesk = (p: Item) => p.slug.startsWith("helix-for-") || p.slug === "helix-hub";
  const desks = activeFilter ? [] : projects.filter(isDesk);
  // With no filter or the Automations filter, automations get their own grouped block.
  const autos = !activeFilter || activeFilter === "automations" ? projects.filter(isAuto) : [];
  const listed = !activeFilter
    ? projects.filter((p) => !isDesk(p) && !isAuto(p))
    : activeFilter === "automations"
      ? []
      : visible;
  const openProject = projects.find((p) => p.slug === openSlug) ?? null;

  return (
    <div role="region" aria-label={t.projects.carouselAria}>
      <div className="mx-auto max-w-2xl text-center">
        <span className="section-eyebrow text-aurora">{t.projects.label}</span>
        <h2 data-reveal-title className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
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
        <button
          type="button"
          onClick={() => setActiveFilter("helix")}
          aria-pressed={activeFilter === "helix"}
          className={filterPillClass(activeFilter === "helix")}
        >
          {t.projects.helixFilter}
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("automations")}
          aria-pressed={activeFilter === "automations"}
          className={filterPillClass(activeFilter === "automations")}
        >
          {t.automations.label}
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

      {desks.length > 0 && live && <HelixShowcase desks={showcase} onViewAll={viewAll} />}

      {desks.length > 0 && !live && (
        <section data-tilt-in aria-labelledby="helix-flagship" className="glow-card mt-12 origin-bottom p-6 sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
            <div>
              <span className="section-eyebrow text-aurora">{t.projects.helixLabel}</span>
              <h3 id="helix-flagship" className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {t.projects.helixTitle}
              </h3>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">{t.projects.helixBody}</p>
            </div>
            <figure>
              {/* preload=none: the 15 MB file is only fetched when someone presses play. */}
              <video
                controls
                playsInline
                preload="none"
                poster="/projects/helix-launch-poster.jpg"
                aria-label={t.projects.helixVideoAria}
                className="aspect-video w-full rounded-lg border border-border bg-surface object-contain"
              >
                <source src="/projects/helix-launch.mp4" type="video/mp4" />
              </video>
              <figcaption className="mt-2 text-xs text-muted">{t.projects.helixVideoCaption}</figcaption>
            </figure>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {desks.map((desk) => (
              <li key={desk.slug}>
                <button
                  type="button"
                  onClick={() => setOpenSlug(desk.slug)}
                  aria-label={t.projects.openCaseAria(desk.title[locale])}
                  className="group block w-full cursor-pointer overflow-hidden rounded-lg border border-border bg-surface text-left outline-hidden transition-colors hover:border-accent focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <div className="relative aspect-16/10 w-full border-b border-border bg-wash">
                    {desk.hasImage && (
                      <Image
                        src={`/projects/${desk.image}`}
                        alt={desk.imageAlt[locale]}
                        fill
                        sizes="(min-width: 640px) 22vw, 45vw"
                        placeholder="blur"
                        blurDataURL={PROJECT_IMAGE_BLUR_DATA_URL}
                        className="object-cover object-top"
                      />
                    )}
                  </div>
                  <p className="px-3 py-2 text-xs font-medium text-foreground group-hover:text-accent sm:text-sm">
                    {desk.title[locale]}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AutomationsBlock items={autos} onOpen={setOpenSlug} />

      {desks.length > 0 && (
        <h3 className="mt-12 text-center text-sm uppercase tracking-[0.15em] text-muted">{t.projects.moreProjects}</h3>
      )}

      <ul data-depth-grid className={`${listed.length === 0 ? "hidden" : desks.length > 0 ? "mt-6" : "mt-12"} grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3`}>
        {listed.map((project) => (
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
                  <span className="text-xs font-medium text-accent">
                    {project.index}
                    {project.tool && (
                      <span className="ml-2 font-normal text-muted">{AUTOMATION_TOOLS.find((x) => x.id === project.tool)?.name}</span>
                    )}
                  </span>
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
