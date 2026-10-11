"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";
import { poseAt, sectionProgress } from "@/lib/world/scroll-path";
import { SECTION_IDS, WAYPOINTS } from "@/lib/world/waypoints";

/** Flies the camera along the waypoint path as the page scrolls, easing toward the target pose. */
export function CameraRig({ parallax }: { parallax: boolean }) {
  const tops = useRef<number[]>([]);
  const warned = useRef(false);
  const pos = useRef(new Vector3(...WAYPOINTS[0].position));
  const look = useRef(new Vector3(...WAYPOINTS[0].look));
  const targetPos = useRef(new Vector3());
  const targetLook = useRef(new Vector3());

  useEffect(() => {
    const measure = () => {
      const found: number[] = [];
      const missing: string[] = [];
      let prev = 0;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) {
          missing.push(id);
          found.push(prev);
          continue;
        }
        prev = el.getBoundingClientRect().top + window.scrollY;
        found.push(prev);
      }
      if (missing.length && !warned.current) {
        warned.current = true;
        console.warn(`[world] page sections not found, their camera stops are merged: ${missing.join(", ")}`);
      }
      tops.current = found;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, []);

  useFrame((state, delta) => {
    const progress = tops.current.length ? sectionProgress(window.scrollY, tops.current) : 0;
    const pose = poseAt(progress, WAYPOINTS);
    targetPos.current.set(...pose.position);
    targetLook.current.set(...pose.look);
    const t = state.clock.elapsedTime;
    targetPos.current.y += Math.sin(t * 0.35) * 0.25;
    if (parallax) {
      targetPos.current.x += state.pointer.x * 0.9;
      targetPos.current.y += state.pointer.y * 0.55;
    }
    const k = 1 - Math.exp(-5 * Math.min(delta, 0.1));
    pos.current.lerp(targetPos.current, k);
    look.current.lerp(targetLook.current, k);
    state.camera.position.copy(pos.current);
    state.camera.lookAt(look.current);
  });

  return null;
}
