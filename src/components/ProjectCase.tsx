"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import type { Project } from "@/data/projects";
import { useLocale } from "@/components/LocaleProvider";
import { PROJECT_IMAGE_BLUR_DATA_URL } from "@/lib/image-placeholder";

type Neighbor = Pick<Project, "slug" | "title">;

/** A shareable, indexable page for one case study: the same content as the modal, laid out to be read. */
export function ProjectCase({
  project,
  hasImage,
  media,
  prev,
  next,
}: {
  project: Project;
  hasImage: boolean;
  /** Gallery items already filtered to files that exist on disk. */
  media: NonNullable<Project["gallery"]>;
  prev: Neighbor | null;
  next: Neighbor | null;
}) {
  const { locale, t } = useLocale();
  const sections = [
    { key: "problem", label: t.projects.sections.problem },
    { key: "approach", label: t.projects.sections.approach },
    { key: "result", label: t.projects.sections.result },
  ] as const;

  return (
    <article className="mx-auto max-w-3xl px-6 pt-32 pb-24 sm:pt-40">
      <Link
        href="/#projects"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        {t.projects.label}
      </Link>

      <p className="mt-8 text-sm font-medium text-accent">{project.index}</p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
        {project.title[locale]}
      </h1>
      <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{project.description[locale]}</p>

      <ul className="mt-5 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <li key={tag} className="rounded-full border border-border px-3 py-1 text-xs text-foreground/70">
            {tag}
          </li>
        ))}
      </ul>

      {project.demoHref && (
        <a
          href={project.demoHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-8 inline-flex px-6 py-3"
        >
          {t.projects.tryLiveDemo}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      )}

      <div className="mt-10 space-y-6">
        {hasImage && (
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface">
            <Image
              src={`/projects/${project.image}`}
              alt={project.imageAlt[locale]}
              fill
              priority
              sizes="(min-width: 768px) 768px, 100vw"
              placeholder="blur"
              blurDataURL={PROJECT_IMAGE_BLUR_DATA_URL}
              className="object-contain"
            />
          </div>
        )}
        {media.map((item) =>
          item.type === "video" ? (
            <video
              key={item.src}
              src={`/projects/${item.src}`}
              controls
              playsInline
              preload="metadata"
              aria-label={item.alt[locale]}
              className="aspect-video w-full rounded-lg border border-border bg-surface object-contain"
            />
          ) : (
            <div key={item.src} className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface">
              <Image
                src={`/projects/${item.src}`}
                alt={item.alt[locale]}
                fill
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-contain"
              />
            </div>
          ),
        )}
      </div>

      <div className="mt-12 space-y-8">
        {sections.map((section) => (
          <section key={section.key}>
            <h2 className="text-xs uppercase tracking-[0.15em] text-accent">{section.label}</h2>
            <p className="mt-2 text-base leading-relaxed text-foreground/85">{project.caseStudy[section.key][locale]}</p>
          </section>
        ))}
      </div>

      <nav aria-label={t.projects.label} className="mt-16 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
        {prev ? (
          <Link href={`/projects/${prev.slug}`} className="group rounded-lg border border-border p-4 transition-colors hover:border-accent">
            <span className="flex items-center gap-2 text-xs text-muted">
              <ArrowLeft size={12} aria-hidden="true" />
              {t.projects.prevAria}
            </span>
            <span className="mt-1 block text-sm font-medium text-foreground group-hover:text-accent">{prev.title[locale]}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/projects/${next.slug}`} className="group rounded-lg border border-border p-4 text-right transition-colors hover:border-accent">
            <span className="flex items-center justify-end gap-2 text-xs text-muted">
              {t.projects.nextAria}
              <ArrowRight size={12} aria-hidden="true" />
            </span>
            <span className="mt-1 block text-sm font-medium text-foreground group-hover:text-accent">{next.title[locale]}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
