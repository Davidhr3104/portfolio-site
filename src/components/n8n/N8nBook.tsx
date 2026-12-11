"use client";

import { CalendarBlank, EnvelopeSimple } from "@phosphor-icons/react";
import { useLocale } from "@/components/LocaleProvider";
import { useSchedule } from "@/components/ScheduleProvider";
import { EMAIL } from "@/components/sections/Contact";
import { ui } from "@/data/n8n-catalog";

/** Visible call to action at the top of the /n8n pages: the same scheduling modal as the nav button, plus a plain email link. */
export function N8nBook({ compact = false }: { compact?: boolean }) {
  const { locale } = useLocale();
  const openSchedule = useSchedule();

  return (
    <div className={`flex flex-wrap items-center gap-3 ${compact ? "" : "justify-center"}`}>
      <button type="button" onClick={openSchedule} className={`btn-primary ${compact ? "px-4 py-2 text-sm" : "px-6 py-3"}`}>
        <CalendarBlank size={16} aria-hidden="true" />
        {ui("topBook", locale)}
      </button>
      <a
        href={`mailto:${EMAIL}`}
        className="inline-flex items-center gap-2 text-sm text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
      >
        <EnvelopeSimple size={16} aria-hidden="true" />
        {ui("topEmail", locale)}
      </a>
    </div>
  );
}
