"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Play, X } from "@phosphor-icons/react";
import { useLocale } from "@/components/LocaleProvider";
import { useFocusTrap } from "@/lib/useFocusTrap";

/** "Watch Helix in 60 seconds": the video is only fetched once someone opens it. */
export function HelixVideo({ className = "" }: { className?: string }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  useFocusTrap(dialog, open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`glossy-pill inline-flex items-center gap-2 px-4 py-2.5 text-sm ${className}`}>
        <Play size={14} weight="fill" aria-hidden="true" />
        {t.helix.watch}
      </button>
      {open &&
        createPortal(
          <div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label={t.helix.watch}
            className="fixed inset-0 z-[60] grid place-items-center bg-background/95 p-4"
          >
            <button
              type="button"
              autoFocus
              onClick={() => setOpen(false)}
              aria-label={t.helix.closeVideo}
              className="absolute top-5 right-5 rounded-full border border-border p-2 text-foreground"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <video
              controls
              autoPlay
              playsInline
              poster="/projects/helix-launch-poster.jpg"
              aria-label={t.projects.helixVideoAria}
              className="aspect-video w-full max-w-4xl rounded-lg border border-border bg-surface"
            >
              <source src="/projects/helix-launch.mp4" type="video/mp4" />
            </video>
          </div>,
          document.body,
        )}
    </>
  );
}
