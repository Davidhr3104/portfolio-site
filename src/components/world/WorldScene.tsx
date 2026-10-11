"use client";

import { Canvas } from "@react-three/fiber";
import { AgentNodes } from "./AgentNodes";
import { AuroraSky } from "./AuroraSky";
import { CameraRig } from "./CameraRig";
import { Starfield } from "./Starfield";
import type { WorldMode } from "@/lib/world/world-mode";

/** The 3D world itself. Loaded on demand, only in the browser, only when the device can run it. */
export default function WorldScene({ mode, onLost }: { mode: Exclude<WorldMode, "fallback">; onLost: () => void }) {
  const full = mode === "full";
  return (
    <Canvas
      dpr={full ? [1, 1.5] : [1, 1.25]}
      camera={{ fov: 55, near: 0.1, far: 400, position: [0, 2, 40] }}
      gl={{ antialias: full, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onLost();
        });
      }}
    >
      <fog attach="fog" args={["#05060b", 40, 150]} />
      <CameraRig parallax={full} />
      <AuroraSky ribbons={full ? 6 : 4} />
      <Starfield count={full ? 2200 : 800} />
      <AgentNodes perStop={full ? 14 : 8} />
    </Canvas>
  );
}
