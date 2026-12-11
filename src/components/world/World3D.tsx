"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { pickWorldMode, type WorldMode, type WorldReason } from "@/lib/world/world-mode";

const WorldScene = dynamic(() => import("./WorldScene"), { ssr: false });

type Decision = { mode: WorldMode; reason: WorldReason | "render-error" | "context-lost" };

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function decide(): Decision {
  return pickWorldMode({
    webgl: hasWebGL(),
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    width: window.innerWidth,
    cores: navigator.hardwareConcurrency,
  });
}

class SceneBoundary extends Component<{ children: ReactNode; onError: (e: unknown) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Fixed 3D backdrop that follows the page scroll. When it cannot run (no WebGL,
 * reduced motion, a crash) the CSS aurora in the hero stays and the reason is
 * written to <html data-world data-world-reason> and the console, never swallowed.
 */
export function World3D() {
  // The camera flight is built from the home page sections, so other pages stay 2D.
  const onHome = usePathname() === "/";
  const [decision, setDecision] = useState<Decision | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!onHome) return;
    setDecision(decide());
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setDecision(decide());
    reduce.addEventListener("change", onChange);
    return () => reduce.removeEventListener("change", onChange);
  }, [onHome]);

  useEffect(() => {
    if (!decision || !onHome) return;
    const root = document.documentElement;
    root.dataset.world = decision.mode;
    root.dataset.worldReason = decision.reason;
    if (decision.mode === "fallback" && decision.reason !== "reduced-motion") {
      console.warn(`[world] 3D disabled, showing the 2D aurora instead. reason: ${decision.reason}`);
    }
    return () => {
      delete root.dataset.world;
      delete root.dataset.worldReason;
    };
  }, [decision, onHome]);

  if (!onHome) return null;
  // Rendered on the server too: a CSS planet shows instantly and stays until the 3D scene has
  // drawn its first frame. Without 3D (fallback) it simply stays as the static background.
  const live = decision && decision.mode !== "fallback";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div className={`planet-placeholder ${live && ready ? "planet-placeholder--gone" : ""}`} />
      {live && (
        <WorldLayer
          mode={decision.mode as Exclude<WorldMode, "fallback">}
          onReady={() => setReady(true)}
          onError={(next) => setDecision(next)}
        />
      )}
    </div>
  );
}

function WorldLayer({
  mode,
  onReady,
  onError,
}: {
  mode: Exclude<WorldMode, "fallback">;
  onReady: () => void;
  onError: (d: Decision) => void;
}) {
  return (
    <>
      <SceneBoundary
        onError={(error) => {
          console.error("[world] the 3D scene crashed, falling back to the 2D aurora", error);
          onError({ mode: "fallback", reason: "render-error" });
        }}
      >
        <WorldScene mode={mode} onReady={onReady} onLost={() => onError({ mode: "fallback", reason: "context-lost" })} />
      </SceneBoundary>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,6,11,0.55)_0%,rgba(5,6,11,0.25)_70%)]" />
    </>
  );
}
