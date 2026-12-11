"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { ShaderMaterial, Vector2, Vector3 } from "three";
import { skyPalette } from "@/lib/world/sky-palette";
import type { ScrollState } from "./ScrollSignal";
import type { Pose } from "@/lib/world/planet-keyframes";

// Drawn straight to clip space, so it ignores the camera: a painted sky behind everything.
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const fragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;
  uniform float uMood;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec2 uPointer;
  uniform vec2 uRes;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < OCTAVES; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return v;
  }
  // soft cloud: gaussian falloff broken up by noise so it never reads as a perfect circle
  float cloud(vec2 p, vec2 c, float r, float seed) {
    float d = length(p - c) / r;
    float n = fbm(p * 2.2 + seed + uTime * 0.02);
    return exp(-d * d * 1.6) * (0.55 + 0.75 * n);
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);
    // deep parallax: the sky drifts up a little as the page is read, and leans with the mouse
    p.y -= uProgress * 0.35;
    p += uPointer * 0.025;

    // the sky's base: a vertical gradient whose colours travel from midnight blue to sunset
    // (lib/world/sky-palette, contrast-checked against white text)
    float h = vUv.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.5, h));
    col = mix(col, uTop, smoothstep(0.5, 1.0, h));

    // a faint milky way rising from lower-left to upper-right; it fades as the sky warms
    float night = 1.0 - 0.8 * smoothstep(0.45, 0.95, uMood);
    float lane = p.y - p.x * 0.28 + 0.02;
    float band = exp(-pow(lane / 0.22, 2.0));
    float haze = fbm(p * 3.2 + vec2(uTime * 0.006, 0.0));
    float lanes = smoothstep(0.35, 0.75, fbm(p * 7.0 + 3.0));
    col += vec3(0.10, 0.15, 0.30) * band * haze * (0.55 + 0.45 * (1.0 - lanes)) * 0.75 * night;
    col += vec3(0.18, 0.26, 0.55) * band * pow(haze, 3.0) * 0.35 * night;

    // two soft colour pools in the sky's own middle tone
    float t = uTime * 0.03;
    col += uMid * cloud(p, vec2(-0.32 * aspect + sin(t) * 0.03, 0.18), 0.5, 1.0) * 0.9;
    col += mix(uMid, uHorizon, 0.5) * cloud(p, vec2(0.28 * aspect, 0.05 + cos(t) * 0.03), 0.45, 4.0) * 0.7;

    // sunset: wispy warm light along the bottom edge as Contact approaches
    float dusk = smoothstep(0.55, 1.0, uMood);
    float wisps = 0.6 + 0.4 * fbm(vec2(p.x * 1.6 + t, p.y * 6.0));
    col += uHorizon * exp(-pow(h / 0.28, 2.0)) * wisps * dusk * 0.6;

    // vignette keeps the edges dark and the text area calm
    float v = smoothstep(1.25, 0.25, length(vec2((vUv.x - 0.5) * 1.6, vUv.y - 0.5)));
    col *= 0.45 + 0.55 * v;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Layer 4: the painted nebula behind everything. Scroll shifts it slowly; the pointer leans it. */
export function Nebula({ scroll, pose, octaves }: { scroll: RefObject<ScrollState>; pose: RefObject<Pose>; octaves: number }) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uProgress: { value: 0 }, uMood: { value: 0 }, uTop: { value: new Vector3() }, uMid: { value: new Vector3() }, uHorizon: { value: new Vector3() }, uPointer: { value: new Vector2() }, uRes: { value: new Vector2(1, 1) } }),
    [],
  );
  const defines = useMemo(() => ({ OCTAVES: octaves }), [octaves]);

  useFrame((state) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    // eased so a jump (anchor link) glides instead of snapping
    u.uProgress.value += (scroll.current.progress - u.uProgress.value) * 0.06;
    // the planet's pose is already eased; one frame behind is invisible
    u.uMood.value = pose.current.mood;
    const sky = skyPalette(pose.current.mood);
    (u.uTop.value as Vector3).set(...sky.top);
    (u.uMid.value as Vector3).set(...sky.mid);
    (u.uHorizon.value as Vector3).set(...sky.horizon);
    (u.uPointer.value as Vector2).lerp(state.pointer, 0.04);
    (u.uRes.value as Vector2).set(state.size.width, state.size.height);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        key={octaves}
        ref={material}
        uniforms={uniforms}
        defines={defines}
        vertexShader={vertex}
        fragmentShader={fragment}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}
