"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Color, Object3D } from "three";
import { buildNodes } from "@/lib/world/nodes";
import { TONES, WAYPOINTS, WORLD_SEED } from "@/lib/world/waypoints";
import { GlowPoints, type GlowData } from "./GlowPoints";

/** The agent network: glowing orbs in a cluster at every camera stop, linked to their neighbours. */
export function AgentNodes({ perStop }: { perStop: number }) {
  const { nodes, links } = useMemo(() => buildNodes(WAYPOINTS, perStop, WORLD_SEED), [perStop]);
  const group = useRef<Object3D>(null);

  const data = useMemo<GlowData>(() => {
    const color = new Color();
    const positions = new Float32Array(nodes.length * 3);
    const sizes = new Float32Array(nodes.length);
    const phases = new Float32Array(nodes.length);
    const colors = new Float32Array(nodes.length * 3);
    nodes.forEach((n, i) => {
      positions.set(n.position, i * 3);
      sizes[i] = n.size * 2.6;
      phases[i] = (i * 0.618) % 1;
      color.set(TONES[n.tone]);
      colors.set([color.r, color.g, color.b], i * 3);
    });
    return { positions, sizes, colors, phases };
  }, [nodes]);

  const lineGeometry = useMemo(() => {
    const arr = new Float32Array(links.length * 6);
    links.forEach(([a, b], i) => {
      arr.set(nodes[a].position, i * 6);
      arr.set(nodes[b].position, i * 6 + 3);
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(arr, 3));
    return g;
  }, [nodes, links]);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.position.y = Math.sin(t * 0.4) * 0.35;
    group.current.rotation.y = Math.sin(t * 0.12) * 0.015;
  });

  return (
    <group ref={group}>
      <GlowPoints data={data} twinkle={0.28} soft={1.5} maxSize={72} />
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color="#8da2ff" transparent opacity={0.22} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
