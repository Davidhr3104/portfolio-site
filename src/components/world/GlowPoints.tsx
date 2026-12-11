"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, PerspectiveCamera, ShaderMaterial } from "three";
import { applyQuietZone } from "./QuietZone";

const vertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uScale;
  uniform float uTwinkle;
  uniform float uMax;
  varying vec3 vColor;
  varying float vFade;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float depth = max(-mv.z, 0.001);
    float tw = 1.0 + uTwinkle * sin(uTime * 1.4 + aPhase * 6.2831);
    gl_PointSize = clamp(aSize * tw * uScale / depth, 1.0, uMax);
    gl_Position = projectionMatrix * mv;
    vColor = aColor;
    // fade in as they leave the camera and out toward the far end, so nothing pops
    vFade = smoothstep(2.0, 9.0, depth) * (1.0 - smoothstep(90.0, 160.0, depth));
  }
`;

const fragment = /* glsl */ `
  uniform float uSoft;
  varying vec3 vColor;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float halo = pow(1.0 - d, uSoft);
    float core = smoothstep(0.35, 0.0, d);
    vec3 col = mix(vColor, vec3(1.0), core * 0.6);
    gl_FragColor = vec4(col, (halo * 0.85 + core * 0.5) * vFade);
  }
`;

export type GlowData = { positions: Float32Array; sizes: Float32Array; colors: Float32Array; phases: Float32Array };

/**
 * Round, soft, size-clamped points that twinkle. Unlike the stock points material
 * these are circles (not squares), never balloon when the camera passes close, and
 * fade in and out with distance.
 */
export function GlowPoints({ data, twinkle, soft, maxSize }: { data: GlowData; twinkle: number; soft: number; maxSize: number }) {
  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(data.positions, 3));
    g.setAttribute("aSize", new BufferAttribute(data.sizes, 1));
    g.setAttribute("aPhase", new BufferAttribute(data.phases, 1));
    g.setAttribute("aColor", new BufferAttribute(data.colors, 3));
    return g;
  }, [data]);

  const material = useMemo(
    () =>
      applyQuietZone(new ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uScale: { value: 600 }, uTwinkle: { value: twinkle }, uMax: { value: maxSize }, uSoft: { value: soft } },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      })),
    [twinkle, maxSize, soft],
  );

  useFrame((state) => {
    const cam = state.camera as PerspectiveCamera;
    const heightPx = state.size.height * state.gl.getPixelRatio();
    material.uniforms.uScale.value = heightPx / (2 * Math.tan((cam.fov * Math.PI) / 360));
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
