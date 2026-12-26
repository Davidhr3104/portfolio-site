"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { heroExit, tiltIn } from "@/lib/world/planet-pose";
import { columnShift, magnetPull, tiltFromPointer } from "@/lib/world/card-depth";

/**
 * Page motion from reference page 1: a thin progress bar, the hero zooming and fading as it
 * leaves, and cards marked `data-tilt-in` leaning back while they enter. Scroll is eased
 * (lerp) so everything glides. Grids marked `data-depth-grid` also get a staggered entrance,
 * column parallax (wide screens) and a 3D tilt toward the cursor (mouse only).
 * Off entirely with prefers-reduced-motion.
 */
/** Staggered entrance and pointer tilt for every `[data-depth-grid]`. Returns its cleanup. */
function enhanceCardGrids() {
  const cleanups: (() => void)[] = [];
  const queue: HTMLElement[] = [];
  let flushing = 0;

  // items entering together come in one after another
  const flush = () => {
    flushing = 0;
    queue.splice(0).forEach((li, k) => {
      li.style.transitionDelay = `${k * 70}ms`;
      li.dataset.depth = "in";
    });
  };
  const entrance = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        entrance.unobserve(e.target);
        queue.push(e.target as HTMLElement);
      }
      if (queue.length && !flushing) flushing = requestAnimationFrame(flush);
    },
    { rootMargin: "0px 0px -8% 0px" }
  );
  // only items still below the screen are hidden first: nothing on screen ever blinks out
  const arm = (li: Element) => {
    if (!(li instanceof HTMLElement) || li.dataset.depth) return;
    if (li.getBoundingClientRect().top < window.innerHeight) {
      li.dataset.depth = "in";
      return;
    }
    li.dataset.depth = "pending";
    entrance.observe(li);
  };

  const fine = window.matchMedia("(pointer: fine)").matches;
  document.querySelectorAll<HTMLElement>("[data-depth-grid]").forEach((grid) => {
    Array.from(grid.children).forEach(arm);
    // filters swap the cards: arm the new ones too
    const mo = new MutationObserver(() => Array.from(grid.children).forEach(arm));
    mo.observe(grid, { childList: true });
    cleanups.push(() => mo.disconnect());

    if (!fine) return;
    let current: HTMLElement | null = null;
    const reset = () => {
      if (!current) return;
      current.style.removeProperty("--rx");
      current.style.removeProperty("--ry");
      current.style.removeProperty("--mx");
      current.style.removeProperty("--my");
      current = null;
    };
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>(".glow-card");
      if (card !== current) reset();
      if (!card) return;
      current = card;
      const t = tiltFromPointer(e.clientX, e.clientY, card.getBoundingClientRect(), 6);
      card.style.setProperty("--rx", `${t.rotateX}deg`);
      card.style.setProperty("--ry", `${t.rotateY}deg`);
      card.style.setProperty("--mx", `${t.mx}%`);
      card.style.setProperty("--my", `${t.my}%`);
    };
    grid.addEventListener("pointermove", onMove);
    grid.addEventListener("pointerleave", reset);
    cleanups.push(() => {
      grid.removeEventListener("pointermove", onMove);
      grid.removeEventListener("pointerleave", reset);
      reset();
    });
  });

  return () => {
    entrance.disconnect();
    cancelAnimationFrame(flushing);
    cleanups.forEach((c) => c());
    document.querySelectorAll<HTMLElement>("[data-depth-grid] > li").forEach((li) => {
      delete li.dataset.depth;
      li.style.transform = "";
      li.style.transitionDelay = "";
    });
  };
}

/**
 * Section titles rise from behind a mask the first time they reach the screen. Only titles still
 * below the fold are hidden first, so nothing already visible ever blinks out; without JS they
 * simply show (globals.css [data-reveal-title]).
 */
function revealTitles() {
  const vh = window.innerHeight;
  const pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal-title]")).filter(
    (el) => el.getBoundingClientRect().top > vh,
  );
  pending.forEach((el) => (el.dataset.reveal = "pending"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).dataset.reveal = "in";
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  pending.forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    document.querySelectorAll<HTMLElement>("[data-reveal-title]").forEach((el) => delete el.dataset.reveal);
  };
}

export function ScrollMotion() {
  const bar = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  // re-run on client navigation so a page's grids and hero get wired up again
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    let smooth = window.scrollY;
    let frame = 0;

    // cursor response (mouse only): magnetic buttons + a faint light that follows the cursor
    const fine = window.matchMedia("(pointer: fine)").matches;
    const cursor = { x: -9999, y: -9999, gx: -9999, gy: -9999, seen: false };
    const onPointer = (e: PointerEvent) => {
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      if (!cursor.seen) {
        cursor.gx = e.clientX;
        cursor.gy = e.clientY;
        cursor.seen = true;
      }
    };
    const onLeave = () => {
      cursor.x = -9999;
      cursor.y = -9999;
    };
    if (fine) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    const tick = () => {
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      smooth += (window.scrollY - smooth) * 0.12;
      if (Math.abs(window.scrollY - smooth) < 0.5) smooth = window.scrollY;
      const progress = max > 0 ? Math.min(1, Math.max(0, smooth / max)) : 0;

      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
      // after the hero, a light veil keeps the cards readable over the bright planet
      // ...and eases off near the end so the sunset behind Contact shows through
      const nearEnd = Math.min(1, Math.max(0, (progress - 0.82) / 0.18));
      const ease = nearEnd * nearEnd * (3 - 2 * nearEnd);
      if (veil.current) veil.current.style.opacity = String(Math.min(1, smooth / vh) * 0.85 * (1 - 0.6 * ease));

      const hero = document.querySelector<HTMLElement>("[data-hero-stage]");
      if (hero) {
        const h = heroExit(smooth, vh);
        hero.style.transform = `translate3d(0, ${h.y}px, 0) scale(${h.scale})`;
        hero.style.opacity = String(h.opacity);
      }
      document.querySelectorAll<HTMLElement>("[data-tilt-in]").forEach((el) => {
        const t = tiltIn(el.getBoundingClientRect().top, vh);
        el.style.transform = `perspective(1400px) rotateX(${t.rotateX}deg) scale(${t.scale})`;
      });

      // columns drift at slightly different speeds (3-column layout only)
      const wide = window.innerWidth >= 1024;
      document.querySelectorAll<HTMLElement>("[data-depth-grid]").forEach((grid) => {
        const r = grid.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        const offset = (r.top + r.height / 2 - vh / 2) / vh;
        Array.from(grid.children).forEach((li, i) => {
          (li as HTMLElement).style.transform = wide ? `translate3d(0, ${columnShift(i % 3, 3, offset, 20)}px, 0)` : "";
        });
      });

      if (fine) {
        document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
          // measure without our own offset so the pull does not feed back on itself
          const r = el.getBoundingClientRect();
          const prev = el.dataset.pull ? el.dataset.pull.split(",").map(Number) : [0, 0];
          const cx = r.left + r.width / 2 - prev[0];
          const cy = r.top + r.height / 2 - prev[1];
          const target = magnetPull(cursor.x - cx, cursor.y - cy, Math.max(r.width, r.height) / 2 + 80, 6);
          const x = prev[0] + (target.x - prev[0]) * 0.2;
          const y = prev[1] + (target.y - prev[1]) * 0.2;
          const settled = Math.abs(x) < 0.05 && Math.abs(y) < 0.05;
          el.dataset.pull = settled ? "" : `${x},${y}`;
          // the CSS `translate` property, so it never fights the button's own hover transform
          el.style.translate = settled ? "" : `${x.toFixed(2)}px ${y.toFixed(2)}px`;
        });
        if (glow.current && cursor.seen) {
          cursor.gx += (cursor.x - cursor.gx) * 0.12;
          cursor.gy += (cursor.y - cursor.gy) * 0.12;
          const on = cursor.x > -9000;
          glow.current.style.opacity = on ? "1" : "0";
          if (on) glow.current.style.transform = `translate3d(${cursor.gx - 190}px, ${cursor.gy - 190}px, 0)`;
        }
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const cleanupCards = enhanceCardGrids();
    const cleanupTitles = revealTitles();

    return () => {
      cleanupCards();
      cleanupTitles();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        el.style.translate = "";
        delete el.dataset.pull;
      });
      // leave the content exactly as the server rendered it
      document.querySelectorAll<HTMLElement>("[data-hero-stage],[data-tilt-in]").forEach((el) => {
        el.style.transform = "";
        el.style.opacity = "";
      });
    };
  }, [pathname]);

  return (
    <>
      <div
        ref={veil}
        aria-hidden="true"
        className="world-fallback-only pointer-events-none fixed inset-0 z-0 opacity-0 bg-[radial-gradient(ellipse_at_center,rgba(5,6,11,0.75)_0%,rgba(5,6,11,0.35)_75%)]"
      />
      {/* a very faint light following the cursor, behind the content (mouse only, see the loop) */}
      <div
        ref={glow}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-0 h-[380px] w-[380px] rounded-full opacity-0 transition-opacity duration-500 bg-[radial-gradient(circle,rgba(140,130,255,0.10)_0%,rgba(140,130,255,0.04)_40%,transparent_70%)]"
      />
      {/* thin gradient bar across the very top (reference page 1), with a faint track and a glowing tip.
          Starts at scaleX(0) inline: Tailwind's scale-x-0 sets the CSS `scale` property, which would
          multiply with this transform and keep the bar at zero forever. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-white/[0.06]">
        <div
          ref={bar}
          style={{ transform: "scaleX(0)" }}
          className="h-full origin-left bg-gradient-to-r from-[#5b7cfa] via-[#a07cf0] to-[#f39a5b] shadow-[0_0_12px_rgba(160,124,240,0.75)]"
        />
      </div>
    </>
  );
}
