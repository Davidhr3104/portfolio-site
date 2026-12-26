"use client";

import { Fragment, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { AuroraRays } from "@/components/AuroraRays";
import { EvidenceDemo } from "@/components/EvidenceDemo";
import { HelixVideo } from "@/components/HelixVideo";
import { useLocale } from "@/components/LocaleProvider";
import { stackCategories } from "@/data/stack";

type Intent = "hiring" | "partnership" | null;

const marqueeItems = stackCategories.flatMap((c) => c.items).filter((i) => i.icon);

export function Hero() {
  const { t } = useLocale();
  const [intent, setIntent] = useState<Intent>(null);

  function toggle(next: Exclude<Intent, null>) {
    setIntent((current) => (current === next ? null : next));
  }

  const ctaHref = intent === "partnership" ? "#process" : "#projects";
  const ctaLabel = intent === "partnership" ? t.hero.ctaProcess : t.hero.ctaWork;
  const subtext =
    intent === "hiring"
      ? t.hero.subtextHiring
      : intent === "partnership"
        ? t.hero.subtextPartnership
        : null;

  return (
    <section id="top" className="relative overflow-hidden">
      <AuroraRays />
      <div data-hero-stage className="relative mx-auto flex max-w-4xl origin-top flex-col items-center px-6 pt-40 pb-20 text-center sm:pt-52 sm:pb-28">
        <Reveal>
          <span className="section-eyebrow text-aurora">{t.hero.role} · David Herrera</span>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="mt-5 text-[clamp(2.5rem,7vw,5rem)] font-semibold leading-[1.05] tracking-tight text-foreground">
            {/* word-by-word rise from behind a mask; pure CSS, so it also plays without JS and is
                skipped with reduced motion (globals.css .rise-word) */}
            {t.hero.headlineStart.split(" ").map((word, i) => (
              <Fragment key={`${word}-${i}`}>
                <span className="rise-mask">
                  <span className="rise-word" style={{ animationDelay: `${150 + i * 70}ms` }}>
                    {word}
                  </span>
                </span>{" "}
              </Fragment>
            ))}
            <span className="rise-mask">
              <span
                className="rise-word"
                style={{ animationDelay: `${150 + t.hero.headlineStart.split(" ").length * 70}ms` }}
              >
                <span className="text-aurora">{t.hero.headlineAccent}</span>
                {t.hero.headlineEnd}
              </span>
            </span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {t.hero.subhead} <span className="text-foreground/70">{t.hero.audience}</span>
          </p>
        </Reveal>
        <Reveal delay={300}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => toggle("hiring")}
              aria-pressed={intent === "hiring"}
              className={`glossy-pill px-4 py-2 text-sm ${intent === "hiring" ? "glossy-pill--active" : ""}`}
            >
              {t.hero.pillHiring}
            </button>
            <button
              type="button"
              onClick={() => toggle("partnership")}
              aria-pressed={intent === "partnership"}
              className={`glossy-pill px-4 py-2 text-sm ${intent === "partnership" ? "glossy-pill--active" : ""}`}
            >
              {t.hero.pillPartnership}
            </button>
          </div>
          {subtext && <p className="mt-3 text-sm text-muted">{subtext}</p>}
        </Reveal>
        <Reveal delay={400}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <a href={ctaHref} data-magnetic className="btn-primary px-6 py-3">
              {ctaLabel}
              <span aria-hidden="true">↓</span>
            </a>
            <HelixVideo />
            <div className="inline-flex items-center gap-2.5">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              <span className="text-sm text-muted">{t.hero.availability}</span>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="relative mx-auto max-w-4xl px-6 pb-20">
        <Reveal delay={500}>
          <EvidenceDemo />
        </Reveal>
      </div>

      <div className="relative border-y border-border/60 bg-wash/50 py-6">
        <div className="marquee-mask-x overflow-hidden" aria-hidden="true">
          <div className="marquee-track-x flex w-max items-center gap-10 pr-10">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={`${item.label}-${i}`} className="inline-flex items-center gap-2 text-sm text-muted">
                {item.icon && (
                  <item.icon
                    size={18}
                    className="shrink-0 text-foreground/50"
                    style={item.color ? { color: item.color } : undefined}
                  />
                )}
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
