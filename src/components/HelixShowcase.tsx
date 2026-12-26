"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { useLocale } from "@/components/LocaleProvider";
import { usePinnedStep } from "@/components/helix-world";
import { sectionHeight } from "@/lib/world/helix-stage";
import { PROJECT_IMAGE_BLUR_DATA_URL } from "@/lib/image-placeholder";
import type { Item } from "@/components/ProjectsGrid";

/** One Helix desk at a time, then the Hub: its avatar steps forward on the left, its case sits on the right. */
export function HelixShowcase({ desks, onViewAll }: { desks: Item[]; onViewAll: () => void }) {
  const { locale, t } = useLocale();
  const ref = useRef<HTMLElement>(null);
  const { step, height } = usePinnedStep(ref, "work", desks.length);
  const [tab, setTab] = useState<"video" | "cover">("video");
  const desk = desks[step];
  if (!desk) return null;
  const video = desk.gallery?.find((g) => g.type === "video");
  const showVideo = video && tab === "video";

  return (
    <section
      ref={ref}
      id="helix-work"
      aria-label={t.projects.helixTitle}
      style={{ height: height ? sectionHeight("work", height) : "640vh" }}
      className="mt-6"
    >
      <div className="sticky top-0 flex h-svh flex-col pt-[200px] max-lg:[@media(max-height:760px)]:pt-[152px] lg:justify-center lg:pt-24">
        <article key={desk.slug} className="helix-rise lg:ml-[38%]">
          <header className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-accent">
              {desk.slug === "helix-hub" ? t.helix.frontDoor : `${String(step + 1).padStart(2, "0")} / ${String(desks.length - 1).padStart(2, "0")}`}
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={onViewAll} className="glossy-pill px-3 py-1.5 text-xs">
                {t.helix.viewAll}
              </button>
              <a href="#contact" className="glossy-pill px-3 py-1.5 text-xs">
                {t.helix.talk}
              </a>
            </div>
          </header>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground lg:text-4xl">{desk.title[locale]}</h3>
          <p className="mt-2 max-lg:[@media(max-height:760px)]:hidden line-clamp-2 text-sm leading-relaxed text-muted lg:line-clamp-3">
            {desk.caseStudy.problem[locale]}
          </p>
          {desk.does && (
            <p className="mt-3 border-l-2 border-accent pl-3 text-sm leading-relaxed text-foreground">
              <b className="block text-xs font-semibold text-accent">{t.helix.does}</b>
              {desk.does[locale]}
            </p>
          )}
          <ul className="mt-3 max-lg:[@media(max-height:760px)]:hidden flex flex-wrap gap-1.5">
            {desk.tags.map((tag) => (
              <li key={tag} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-foreground/70">
                {tag}
              </li>
            ))}
          </ul>
          {video && (
            <div className="mt-3 flex gap-2">
              {(["video", "cover"] as const).map((k) => (
                <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className="glossy-pill px-3 py-1 text-xs">
                  {k === "video" ? t.helix.video : t.helix.cover}
                </button>
              ))}
            </div>
          )}
          <div className="relative mt-3 aspect-video max-h-[24svh] max-lg:[@media(max-height:760px)]:max-h-[20svh] w-full overflow-hidden rounded-lg border border-border bg-surface lg:max-h-[32svh] lg:[@media(max-height:760px)]:max-h-[26svh]">
            {showVideo ? (
              // preload=none: the file is only fetched when someone presses play.
              <video
                key={video.src}
                controls
                playsInline
                preload="none"
                poster={`/projects/${desk.image}`}
                aria-label={video.alt[locale]}
                className="h-full w-full object-contain"
              >
                <source src={`/projects/${video.src}`} type="video/mp4" />
              </video>
            ) : (
              desk.hasImage && (
                <Image
                  src={`/projects/${desk.image}`}
                  alt={desk.imageAlt[locale]}
                  fill
                  sizes="(min-width: 1024px) 680px, 100vw"
                  placeholder="blur"
                  blurDataURL={PROJECT_IMAGE_BLUR_DATA_URL}
                  className="object-contain"
                />
              )
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {desk.demoHref && (
              <a href={desk.demoHref} target="_blank" rel="noopener noreferrer" className="btn-primary px-4 py-2 text-sm">
                {t.projects.tryLiveDemo}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
            <Link href={`/projects/${desk.slug}`} className="glossy-pill px-4 py-2 text-sm">
              {t.projects.viewFullCase}
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
