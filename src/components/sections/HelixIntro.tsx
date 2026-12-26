"use client";

import { useRef } from "react";
import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import { HelixVideo } from "@/components/HelixVideo";
import { scrollToDesk, usePinnedStep, useWorldLive } from "@/components/helix-world";
import { INTRO_STEPS, sectionHeight } from "@/lib/world/helix-stage";

/** "What is Helix": five steps, one per scroll stop, while the avatars act each one out. */
export function HelixIntro() {
  const { t } = useLocale();
  const live = useWorldLive();
  const ref = useRef<HTMLElement>(null);
  const { step, height } = usePinnedStep(ref, "intro", INTRO_STEPS);
  const { steps } = t.helix;
  const hubLink = (
    <Link href="/projects/helix-hub" className="text-sm text-accent underline underline-offset-4">
      {t.helix.hubCase}
    </Link>
  );

  if (!live) {
    return (
      <section ref={ref} id="helix" aria-label={steps[0].eyebrow} className="mx-auto max-w-3xl px-6 py-20">
        <p className="mb-3 text-xl font-semibold text-foreground">{t.helix.flagship}</p>
        <span className="section-eyebrow text-aurora">{steps[0].eyebrow}</span>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{steps[0].title}</h2>
        <p className="mt-4 text-muted">{steps[0].body}</p>
        <ol className="mt-6 space-y-3">
          {steps.slice(1).map((s) => (
            <li key={s.title} className="border-l-2 border-accent pl-4">
              <h3 className="font-semibold text-foreground">{s.title}</h3>
              <p className="text-sm text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <HelixVideo />
          {hubLink}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      id="helix"
      aria-label={steps[0].eyebrow}
      style={{ height: height ? sectionHeight("intro", height) : "350vh" }}
    >
      <div className="sticky top-0 h-svh">
        <div className="mx-auto flex h-full max-w-6xl flex-col px-6 pt-[385px] max-lg:[@media(max-height:760px)]:pt-[322px] lg:justify-center lg:pt-16 lg:[@media(max-height:680px)]:pt-20">
          <div className="lg:w-[36%]">
            <p className="mb-2 text-lg font-semibold tracking-tight text-foreground lg:mb-4 lg:text-2xl">{t.helix.flagship}</p>
            <div key={step} className="helix-rise">
              <span className="section-eyebrow text-aurora">{steps[step].eyebrow}</span>
              <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                {steps[step].title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base lg:min-h-[6.5rem]">{steps[step].body}</p>
            </div>
            <ol aria-hidden="true" className="mt-3 max-lg:[@media(max-height:760px)]:hidden flex flex-wrap gap-x-3 gap-y-1 text-xs lg:mt-4 lg:flex-col lg:gap-2 lg:[@media(max-height:680px)]:gap-1 lg:text-sm">
              {steps.slice(1).map((s, i) => (
                <li
                  key={s.title}
                  className={`border-l-2 pl-2.5 transition-colors ${i < step ? "border-accent text-foreground" : "border-border text-muted"}`}
                >
                  {s.title}
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap items-center gap-3 lg:mt-7 lg:[@media(max-height:680px)]:mt-4">
              <button type="button" onClick={() => scrollToDesk(0)} className="glossy-pill px-4 py-2 text-sm">
                {t.helix.skip}
              </button>
              <a href="#contact" className="btn-primary px-4 py-2 text-sm">
                {t.helix.talk}
              </a>
              {step === 0 && (
                // short phones: the hero already offers the video
                <div className="contents max-lg:[@media(max-height:760px)]:hidden">
                  <HelixVideo />
                  {hubLink}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
