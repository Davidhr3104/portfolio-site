"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BackSide, DoubleSide, Group, Mesh, ShaderMaterial, Vector2, Vector3 } from "three";
import { PLANET_RADIUS } from "@/lib/world/planet-pose";
import { introProgress } from "@/lib/world/intro";
import { buildKeyframes, poseAt, type Anchors, type Keyframe, type Pose } from "@/lib/world/planet-keyframes";
import type { ScrollState } from "./ScrollSignal";

/* Look reference: design-assets/planet-refs/layer-planet.webp and layer-rings.webp. */

export const NOISE = /* glsl */ `
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }
  float fbm3(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; }
    return v;
  }
`;

const planetVertex = /* glsl */ `
  varying vec3 vObj;
  varying vec3 vViewNormal;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vObj = normalize(position);
    vViewNormal = normalize(normalMatrix * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const planetFragment = /* glsl */ `
  ${NOISE}
  uniform vec3 uLight;
  uniform vec2 uWarm; // x: 0 = night-blue rim, 1 = sunset rim
  varying vec3 vObj;
  varying vec3 vViewNormal;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  // thin anti-aliased line where value crosses level
  float contour(float value, float level, float widthPx) {
    float w = fwidth(value) * widthPx;
    return 1.0 - smoothstep(0.0, w, abs(value - level));
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 v = normalize(vViewDir);
    vec3 vn = normalize(vViewNormal);

    // continents: one noise field, the coastline is a single level of it
    float h = fbm3(vObj * 2.1);
    float land = smoothstep(0.515, 0.53, h);
    float coast = contour(h, 0.52, 1.1);
    // "borders": contour lines of a second field, only on land
    float b = fbm3(vObj * 4.3 + 7.0);
    float borders = max(contour(b, 0.45, 1.0), contour(b, 0.58, 1.0)) * land;
    // faint relief inside the land masses
    float relief = fbm3(vObj * 11.0) * land;

    vec3 ocean = vec3(0.020, 0.040, 0.085);
    vec3 ground = vec3(0.24, 0.28, 0.38) + relief * vec3(0.12, 0.13, 0.17);
    vec3 col = mix(ocean, ground, land);

    // soft day side on the right, deep night on the left (like the reference)
    float day = smoothstep(-0.25, 0.85, dot(n, uLight));
    col *= 0.22 + 1.0 * day;

    // line work glows a little brighter where it is lit
    vec3 lineCol = vec3(0.55, 0.74, 1.0);
    col += lineCol * coast * (0.45 + 0.75 * day);
    col += lineCol * borders * 0.16 * (0.4 + 0.6 * day);

    // atmosphere rim: blue on the left, violet on top, warm orange on the lit right edge
    float fres = pow(1.0 - max(dot(n, v), 0.0), 4.5);
    vec3 cool = mix(vec3(0.30, 0.52, 1.0), vec3(0.95, 0.45, 0.55), uWarm.x);
    vec3 rim = mix(cool, vec3(1.0, 0.56, 0.26), smoothstep(-0.2, 0.75, vn.x));
    rim = mix(rim, vec3(0.62, 0.42, 1.0), smoothstep(0.35, 0.95, vn.y) * 0.5);
    col += rim * fres * 2.2;

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Soft cloud layer just above the ground, lit by the same sun as the planet (no specks: broad fbm bands).
const cloudVertex = /* glsl */ `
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

const cloudFragment = /* glsl */ `
  ${NOISE}
  uniform vec3 uLight;
  uniform float uTime;
  varying vec3 vObj;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vec3 n = normalize(vWorldNormal);
    // stretched along latitude so they read as weather bands, slowly drifting
    vec3 q = vObj * vec3(2.6, 4.2, 2.6) + vec3(uTime * 0.012, 0.0, -uTime * 0.008);
    float c = fbm3(q + 1.7 * fbm3(q * 1.9));
    float cover = smoothstep(0.52, 0.72, c);
    float day = smoothstep(-0.15, 0.7, dot(n, uLight));
    // thinner towards the limb so the atmosphere rim stays clean
    float facing = clamp(dot(n, normalize(vViewDir)), 0.0, 1.0);
    float a = cover * (0.08 + 0.55 * day) * smoothstep(0.0, 0.35, facing);
    vec3 col = mix(vec3(0.35, 0.42, 0.62), vec3(0.88, 0.92, 1.0), day);
    gl_FragColor = vec4(col, a);
  }
`;

const atmosVertex = /* glsl */ `
  varying vec3 vViewNormal;
  void main() {
    vViewNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosFragment = /* glsl */ `
  uniform vec2 uWarm;
  varying vec3 vViewNormal;
  void main() {
    vec3 vn = normalize(vViewNormal);
    // back faces of a slightly larger sphere: brightest hugging the planet edge (normal facing
    // away from the camera), fading to nothing at the halo's own outer edge (normal sideways)
    float glow = pow(smoothstep(0.0, 0.4, -vn.z), 2.4);
    vec3 cool = mix(vec3(0.28, 0.48, 1.0), vec3(0.95, 0.42, 0.5), uWarm.x);
    vec3 col = mix(cool, vec3(1.0, 0.55, 0.25), smoothstep(-0.25, 0.8, vn.x));
    col = mix(col, vec3(0.6, 0.4, 1.0), smoothstep(0.3, 0.95, vn.y) * 0.45);
    gl_FragColor = vec4(col, glow * 0.9);
  }
`;

const ringVertex = /* glsl */ `
  varying vec2 vLocal;
  void main() {
    vLocal = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ringFragment = /* glsl */ `
  uniform float uInner;
  uniform float uOuter;
  varying vec2 vLocal;
  float hash1(float x) { return fract(sin(x * 91.17) * 43758.5453); }
  void main() {
    float r = length(vLocal);
    float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);
    // many fine concentric bands of different brightness, like a real ring system
    float band = floor(t * 70.0);
    float bright = 0.25 + 0.75 * hash1(band);
    float edge = abs(fract(t * 70.0) - 0.5);
    float fine = smoothstep(0.5, 0.2, edge);
    // two clear gaps and a brighter inner group
    float gapA = smoothstep(0.32, 0.34, t) * (1.0 - smoothstep(0.37, 0.39, t));
    float gapB = smoothstep(0.68, 0.69, t) * (1.0 - smoothstep(0.72, 0.73, t));
    float gaps = 1.0 - 0.85 * max(gapA, gapB);
    float inner = mix(1.0, 0.55, smoothstep(0.0, 1.0, t));
    float fade = smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.86, t);
    // brighter on the side facing the light
    float ang = atan(vLocal.y, vLocal.x);
    float lit = 0.55 + 0.45 * cos(ang - 0.6);
    float a = bright * mix(0.55, 1.0, fine) * gaps * inner * fade * lit;
    vec3 col = mix(vec3(0.55, 0.66, 1.0), vec3(0.86, 0.90, 1.0), bright);
    gl_FragColor = vec4(col, a * 0.5);
  }
`;

const INNER = PLANET_RADIUS * 1.5;
const OUTER = PLANET_RADIUS * 2.1;

/**
 * Layer 1 of the planet look: a dark world with line-drawn continents, a blue → violet → orange
 * atmosphere and a fine ring system. It grows, turns and sinks as the page is scrolled
 * (lib/world/planet-pose), and the camera closes in. One frame callback drives it all.
 */
export function PlanetSystem({
  scroll,
  anchors,
  poseOutRef,
  detail,
  parallax,
}: {
  scroll: RefObject<ScrollState>;
  anchors: RefObject<{ value: Anchors; version: number }>;
  /** Where this frame's pose is published for the other layers (the sky reads its mood). */
  poseOutRef: RefObject<Pose>;
  detail: "full" | "lite";
  parallax: boolean;
}) {
  const system = useRef<Group>(null);
  const planet = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const clouds = useRef<Mesh>(null);
  const smooth = useRef(0);
  // opening glide: starts on the first frame; skipped if the visitor already scrolled
  const intro = useRef<{ start: number; skip: boolean } | null>(null);
  const frames = useRef<{ list: Keyframe[]; version: number }>({ list: [], version: -1 });
  const look = useMemo(() => new Vector3(0, 0, 0), []);
  const planetUniforms = useMemo(
    () => ({ uLight: { value: new Vector3(0.75, 0.3, 0.6).normalize() }, uWarm: { value: new Vector2(0, 0) } }),
    [],
  );
  // the atmosphere shares the warmth with the planet rim
  const atmosUniforms = useMemo(() => ({ uWarm: planetUniforms.uWarm }), [planetUniforms]);
  // shares the planet's light vector object, so clouds follow the night → day sweep for free
  const cloudUniforms = useMemo(() => ({ uLight: planetUniforms.uLight, uTime: { value: 0 } }), [planetUniforms]);
  const ringUniforms = useMemo(() => ({ uInner: { value: INNER }, uOuter: { value: OUTER } }), []);
  const segs = detail === "full" ? 128 : 64;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    // rebuild the choreography only when the sections were re-measured
    const a = anchors.current;
    if (a.version !== frames.current.version) {
      const built = buildKeyframes(a.value);
      if (a.version > 0 && built.missing.length) console.warn("[planet] sections not found:", built.missing.join(", "));
      if (built.dropped.length) console.warn("[planet] keyframes out of order, skipped:", built.dropped.map((d) => `${d.id}.${d.at}`).join(", "));
      frames.current = { list: built.frames, version: a.version };
    }
    // eased progress: the planet glides after the scroll instead of snapping (page-1 feel)
    smooth.current += (scroll.current.progress - smooth.current) * (1 - Math.exp(-dt * 3.2));
    const pose = poseAt(smooth.current, frames.current.list, { lateral: parallax });
    poseOutRef.current = pose;
    const t = state.clock.elapsedTime;
    const turn = smooth.current * 1.8;

    const g = system.current;
    if (g) {
      g.position.set(pose.x, pose.y, 0);
      g.scale.setScalar(pose.scale);
    }
    if (planet.current) planet.current.rotation.y = t * 0.035 + turn;
    if (clouds.current) {
      clouds.current.rotation.y = t * 0.022 + turn * 0.8;
      (clouds.current.material as ShaderMaterial).uniforms.uTime.value = t;
    }
    if (ring.current) ring.current.rotation.z = t * 0.03 + turn * 0.6 + scroll.current.energy * 0.4;

    // light swings from behind-left (night) to the right (day)
    const la = -1.7 + pose.light * 2.6;
    planetUniforms.uLight.value.set(Math.sin(la), 0.3, Math.cos(la)).normalize();
    // the blue side of the rim turns rose as the sky turns to sunset
    planetUniforms.uWarm.value.setX(Math.min(1, Math.max(0, (pose.mood - 0.55) / 0.45)));

    if (!intro.current) intro.current = { start: t, skip: window.scrollY > 40 };
    const ip = intro.current.skip ? 1 : introProgress(t - intro.current.start);
    if (g) g.scale.setScalar(pose.scale * (0.9 + 0.1 * ip));

    const cam = state.camera;
    const mx = parallax ? state.pointer.x : 0;
    const my = parallax ? state.pointer.y : 0;
    const camZ = pose.cameraZ + (1 - ip) * 16;
    cam.position.set(Math.sin(pose.orbit) * camZ + mx * 1.1, my * 0.7 + (1 - ip) * 2, Math.cos(pose.orbit) * camZ);
    cam.lookAt(look);
  });

  return (
    <group ref={system}>
      <mesh ref={planet} rotation={[0.18, 0, 0.12]}>
        <sphereGeometry args={[PLANET_RADIUS, segs, segs]} />
        <shaderMaterial uniforms={planetUniforms} vertexShader={planetVertex} fragmentShader={planetFragment} />
      </mesh>
      <mesh ref={clouds} rotation={[0.18, 0, 0.12]} scale={1.025}>
        <sphereGeometry args={[PLANET_RADIUS, segs, segs]} />
        <shaderMaterial uniforms={cloudUniforms} vertexShader={cloudVertex} fragmentShader={cloudFragment} transparent depthWrite={false} />
      </mesh>
      <mesh scale={1.06}>
        <sphereGeometry args={[PLANET_RADIUS, segs / 2, segs / 2]} />
        <shaderMaterial
          uniforms={atmosUniforms}
          vertexShader={atmosVertex}
          fragmentShader={atmosFragment}
          side={BackSide}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      {/* tilted like the reference: lower-left to upper-right, seen almost edge-on */}
      <group rotation={[-1.36, 0.12, 0.32]}>
        <mesh ref={ring}>
          <ringGeometry args={[INNER, OUTER, detail === "full" ? 256 : 128, 1]} />
          <shaderMaterial
            uniforms={ringUniforms}
            vertexShader={ringVertex}
            fragmentShader={ringFragment}
            side={DoubleSide}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
}
