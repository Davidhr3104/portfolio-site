"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, DoubleSide, ShaderMaterial } from "three";
import { TONES } from "@/lib/world/waypoints";

const vertex = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += sin(p.x * 0.09 + uTime * 0.35 + uPhase) * 3.0;
    p.y += sin(p.x * 0.05 + uTime * 0.2 + uPhase * 2.0) * 1.2;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uA;
  uniform vec3 uB;
  void main() {
    float curtain = 0.55 + 0.45 * sin(vUv.x * 14.0 + sin(vUv.x * 3.0 + uTime * 0.4 + uPhase) * 2.0 + uTime * 0.25);
    // soft on every side: no visible plane edges, no horizon step
    float fall = smoothstep(0.0, 0.55, vUv.y) * pow(1.0 - vUv.y, 1.6);
    float sides = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
    vec3 col = mix(uA, uB, vUv.x + 0.15 * sin(uTime * 0.2 + uPhase));
    gl_FragColor = vec4(col, curtain * fall * sides * 1.15);
  }
`;

function Ribbon({ z, y, phase, a, b }: { z: number; y: number; phase: number; a: string; b: string }) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPhase: { value: phase }, uA: { value: new Color(a) }, uB: { value: new Color(b) } }),
    [phase, a, b],
  );
  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta;
  });
  return (
    <mesh position={[0, y, z]} rotation={[-0.15, 0, 0]}>
      <planeGeometry args={[120, 30, 64, 1]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

/** Curtains of aurora hung above the flight path, one every ~40 units. */
export function AuroraSky({ ribbons }: { ribbons: number }) {
  return (
    <group>
      {Array.from({ length: ribbons }, (_, i) => (
        <Ribbon
          key={i}
          z={-8 - i * (200 / ribbons)}
          y={16 + (i % 3) * 3}
          phase={i * 1.7}
          a={TONES[i % 3]}
          b={TONES[(i + 1) % 3]}
        />
      ))}
    </group>
  );
}
