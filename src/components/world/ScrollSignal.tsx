"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import { scrollEnergy } from "@/lib/world/scroll-velocity";

/** Shared per-frame scroll state. Written once per frame by <ScrollSignal>, read by the layers. */
export type ScrollState = {
  /** 0..1 smooth scroll speed. */
  energy: number;
  /** 0..1 position through the whole page. */
  progress: number;
  /** Total pixels scrolled so far in either direction (drives phases that should only move while scrolling). */
  travel: number;
  lastY: number;
};

export const initialScrollState = (): ScrollState => ({ energy: 0, progress: 0, travel: 0, lastY: -1 });

/**
 * Reads window scroll once per frame and updates the shared state. Mount it before the
 * layers so they read this frame's values (r3f runs frame callbacks in mount order).
 */
export function ScrollSignal({ stateRef }: { stateRef: RefObject<ScrollState> }) {
  useFrame((_, delta) => {
    const y = window.scrollY;
    const vh = window.innerHeight || 1;
    const prevY = stateRef.current.lastY;
    const dy = prevY < 0 ? 0 : y - prevY;
    const max = document.documentElement.scrollHeight - vh;
    stateRef.current = {
      lastY: y,
      travel: stateRef.current.travel + Math.abs(dy),
      energy: scrollEnergy(stateRef.current.energy, dy, delta, vh),
      progress: max > 0 ? Math.min(1, Math.max(0, y / max)) : 0,
    };
  });
  return null;
}
