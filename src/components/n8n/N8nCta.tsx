"use client";

import Link from "next/link";
import { CalendarBlank } from "@phosphor-icons/react";
import { useLocale } from "@/components/LocaleProvider";
import { useSchedule } from "@/components/ScheduleProvider";
import { ui } from "@/data/n8n-catalog";

/** Closing call to action of the /n8n pages: opens the same scheduling modal as the nav button. */
export function N8nCta() {
  const { locale } = useLocale();
  const openSchedule = useSchedule();
  const u = (key: string) => ui(key, locale);

  return (
    <section aria-labelledby="n8n-cta" className="glow-card mt-20 px-6 py-10 text-center sm:px-12 sm:py-14">
      <span className="section-eyebrow text-aurora">{u("ctaEyebrow")}</span>
      <h2 id="n8n-cta" className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {u("ctaHeadline")}
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">{u("ctaText")}</p>
      <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <button type="button" onClick={openSchedule} className="btn-primary px-6 py-3">
          <CalendarBlank size={16} aria-hidden="true" />
          {u("ctaButton")}
        </button>
        <Link href="/#contact" className="text-sm text-muted underline-offset-4 transition-colors hover:text-accent hover:underline">
          {u("ctaSecondary")}
        </Link>
      </div>
    </section>
  );
}
