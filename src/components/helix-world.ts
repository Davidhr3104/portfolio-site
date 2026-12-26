"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { stepHeight, stepIndex } from "@/lib/world/helix-stage";

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-world"] });
  return () => observer.disconnect();
};

/** True when the 3D avatars are running (World3D writes <html data-world>). False on the server. */
export function useWorldLive() {
  return useSyncExternalStore(
    subscribe,
    () => ["full", "lite"].includes(document.documentElement.dataset.world ?? ""),
    () => false,
  );
}

/** Which step of a pinned section the scroll is on, plus the screen height its size comes from. */
export function usePinnedStep(ref: RefObject<HTMLElement | null>, section: "intro" | "work", count: number) {
  const [state, setState] = useState({ step: 0, height: 0 });
  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const step = stepIndex(el.getBoundingClientRect().top, stepHeight(section, window.innerHeight), count);
      const height = window.innerHeight;
      setState((s) => (s.step === step && s.height === height ? s : { step, height }));
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [ref, section, count]);
  return state;
}

export function scrollToDesk(index: number) {
  const el = document.getElementById("helix-work");
  if (!el) {
    document.getElementById("projects")?.scrollIntoView();
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top + stepHeight("work", window.innerHeight) * (index + 0.5) });
}
