"use client";

import { useFrame } from "@react-three/fiber";
import { Vector2, type Material } from "three";
import { QUIET_GLSL } from "@/lib/world/quiet-zone";

/** One uniform shared by every quiet material, so a single update per frame reaches all of them. */
const QUIET_RES = { value: new Vector2(1, 1) };

/**
 * Makes a material fade out in the central text column (see lib/world/quiet-zone).
 * Works for built-in and custom shaders: the mask multiplies the final alpha, which also
 * dims additive materials since three's additive blending is weighted by source alpha.
 * Throws if the shader has no main() to patch, so a silent no-op cannot slip through.
 */
export function applyQuietZone<T extends Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uQuietRes = QUIET_RES;
    const src = shader.fragmentShader;
    const end = src.lastIndexOf("}");
    if (!src.includes("void main") || end < 0) {
      throw new Error(`[world] quiet zone: cannot patch fragment shader of ${material.type}`);
    }
    shader.fragmentShader =
      QUIET_GLSL + src.slice(0, end) + "  gl_FragColor.a *= quietMask(gl_FragCoord.xy);\n" + src.slice(end);
  };
  material.customProgramCacheKey = () => "quiet-zone";
  return material;
}

/** Keeps the shared resolution uniform in step with the canvas drawing buffer. Mount once per scene. */
export function QuietZoneSync() {
  useFrame((state) => {
    state.gl.getDrawingBufferSize(QUIET_RES.value);
  });
  return null;
}
