"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, PerspectiveCamera, ShaderMaterial, Vector3 } from "three";
import { moonScreen } from "@/lib/world/moon-path";
import type { Pose } from "@/lib/world/planet-keyframes";
import { NOISE } from "./PlanetSystem";

const vertex = /* glsl */ `
  varying vec3 vObj;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vObj = normalize(position);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  ${NOISE}
  uniform vec3 uLight;
  varying vec3 vObj;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vec3 n = normalize(vWorldNormal);
    // grey rock with darker maria and soft crater-like pits
    float maria = smoothstep(0.45, 0.62, fbm3(vObj * 2.4 + 3.0));
    float pits = smoothstep(0.62, 0.7, fbm3(vObj * 9.0));
    vec3 rock = mix(vec3(0.34, 0.35, 0.40), vec3(0.17, 0.18, 0.22), maria) * (1.0 - 0.25 * pits);
    float lit = smoothstep(-0.05, 0.6, dot(n, uLight));
    vec3 col = rock * (0.05 + 0.95 * lit);
    // thin cool rim so it separates from the dark sky
    float rim = pow(1.0 - max(dot(n, normalize(vViewDir)), 0.0), 3.0);
    col += vec3(0.35, 0.45, 0.9) * rim * 0.45;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DEPTH = 9;
const RADIUS = 0.62;

/**
 * A small moon close to the camera, in the right margin. It is placed in camera space every
 * frame (lib/world/moon-path), so it never drifts over the text, while the planet behind it moves
 * on its own path: the difference in speed is what reads as depth. Full mode only.
 */
export function Moon({ poseRef }: { poseRef: RefObject<Pose> }) {
  const mesh = useRef<Mesh>(null);
  const smooth = useRef(0);
  const local = useMemo(() => new Vector3(), []);
  const uniforms = useMemo(() => ({ uLight: { value: new Vector3(1, 0.3, 0.5).normalize() } }), []);

  useFrame((state, delta) => {
    const m = mesh.current;
    if (!m) return;
    const cam = state.camera as PerspectiveCamera;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const target = max > 0 ? window.scrollY / max : 0;
    smooth.current += (target - smooth.current) * (1 - Math.exp(-Math.min(delta, 0.1) * 2.6));
    const s = moonScreen(smooth.current);
    const halfH = Math.tan(((cam.fov ?? 50) * Math.PI) / 360) * DEPTH;
    local.set(s.x * halfH * cam.aspect, s.y * halfH, -DEPTH);
    m.position.copy(cam.localToWorld(local));
    m.rotation.y = state.clock.elapsedTime * 0.05 + smooth.current * 2;
    // same sun as the planet
    const la = -1.7 + poseRef.current.light * 2.6;
    (m.material as ShaderMaterial).uniforms.uLight.value.set(Math.sin(la), 0.3, Math.cos(la)).normalize();
  });

  return (
    <mesh ref={mesh}>
      <sphereGeometry args={[RADIUS, 48, 48]} />
      <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} />
    </mesh>
  );
}
