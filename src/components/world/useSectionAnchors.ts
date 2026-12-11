"use client";

import { useEffect, useRef } from "react";
import type { Anchors, SectionId } from "@/lib/world/planet-keyframes";

const IDS: SectionId[] = ["top", "projects", "about", "process", "impact", "contact"];

/**
 * Measures where each home-page section starts and ends, as a fraction of the scrollable page.
 * Re-measures on resize and whenever the page height changes (filters, images, locale).
 * Read by the planet each frame; nothing re-renders.
 */
export function useSectionAnchors() {
  const anchors = useRef<{ value: Anchors; version: number }>({ value: {}, version: 0 });

  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const next: Anchors = {};
      for (const id of IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        next[id] = { start: top / max, end: (top + el.offsetHeight - window.innerHeight) / max };
      }
      anchors.current = { value: next, version: anchors.current.version + 1 };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return anchors;
}
