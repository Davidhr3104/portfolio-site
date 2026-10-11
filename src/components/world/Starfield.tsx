"use client";

import { useMemo } from "react";
import { Color } from "three";
import { GlowPoints, type GlowData } from "./GlowPoints";

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TINTS = ["#dfe6ff", "#b9c8ff", "#d8c9ff", "#ffe2cc"];

/** Stars scattered along the whole flight path: round, softly twinkling, a few brighter than the rest. */
export function Starfield({ count }: { count: number }) {
  const data = useMemo<GlowData>(() => {
    const rand = seeded(42);
    const color = new Color();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 140;
      positions[i * 3 + 1] = (rand() - 0.5) * 70;
      positions[i * 3 + 2] = 60 - rand() * 280;
      sizes[i] = rand() < 0.06 ? 0.5 + rand() * 0.35 : 0.14 + rand() * 0.2;
      phases[i] = rand();
      color.set(TINTS[Math.floor(rand() * TINTS.length)]);
      colors.set([color.r, color.g, color.b], i * 3);
    }
    return { positions, sizes, colors, phases };
  }, [count]);

  return <GlowPoints data={data} twinkle={0.35} soft={2.2} maxSize={14} />;
}
