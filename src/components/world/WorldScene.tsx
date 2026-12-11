"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Nebula } from "./Nebula";
import { PlanetSystem } from "./PlanetSystem";
import { Moon } from "./Moon";
import { Glow } from "./Glow";
import { useSectionAnchors } from "./useSectionAnchors";
import { ScrollSignal, initialScrollState, type ScrollState } from "./ScrollSignal";
import type { WorldMode } from "@/lib/world/world-mode";
import { REST_POSE, type Pose } from "@/lib/world/planet-keyframes";

/**
 * The 3D world: deep space with a faint milky way, and a planet with its rings that grows,
 * turns and sinks as the page is scrolled while the camera closes in.
 * Look: design-assets/planet-refs (reference page 2). Motion: reference page 1.
 * Loaded on demand, only in the browser, only when the device can run it.
 */
/** Tells the page the scene has drawn its first frame, so the CSS placeholder can fade out. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

export default function WorldScene({
  mode,
  onLost,
  onReady,
}: {
  mode: Exclude<WorldMode, "fallback">;
  onLost: () => void;
  onReady: () => void;
}) {
  const full = mode === "full";
  const scroll = useRef<ScrollState>(initialScrollState());
  const anchors = useSectionAnchors();
  const pose = useRef<Pose>(REST_POSE);
  return (
    <Canvas
      dpr={full ? [1, 1.5] : [1, 1.25]}
      camera={{ fov: 50, near: 0.1, far: 200, position: [0, 0, 24] }}
      gl={{ antialias: full, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onLost();
        });
      }}
    >
      {/* must stay first: the layers below read the scroll state it writes each frame */}
      <ScrollSignal stateRef={scroll} />
      <Nebula scroll={scroll} pose={pose} octaves={full ? 5 : 3} />
      <PlanetSystem scroll={scroll} anchors={anchors} poseOutRef={pose} detail={full ? "full" : "lite"} parallax={full} />
      {/* after the planet: it reads the camera the planet has just placed */}
      {full && <Moon poseRef={pose} />}
      {full && <Glow />}
      <FirstFrame onReady={onReady} />
    </Canvas>
  );
}
