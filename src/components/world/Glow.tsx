"use client";

import { Component, useLayoutEffect, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { LinearSRGBColorSpace } from "three";

/** If the post-processing pipeline fails, keep the scene without it, and say so in the console. */
class SkipOnError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[world] bloom disabled, post-processing failed to start:", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Soft bloom on the brightest parts only (atmosphere rim, lit ring, the sunrise at Contact):
 * a high threshold keeps the text-free dark areas and the planet's surface untouched.
 * Full mode only; it costs a few extra full-screen passes.
 */
export function Glow() {
  const get = useThree((state) => state.get);
  // The scene's shaders already write final display colours. The composer's last pass would
  // encode them linear → sRGB again and wash the dark sky out to grey, so output as-is.
  useLayoutEffect(() => {
    const renderer = get().gl;
    const previous = renderer.outputColorSpace;
    renderer.outputColorSpace = LinearSRGBColorSpace;
    return () => {
      renderer.outputColorSpace = previous;
    };
  }, [get]);

  return (
    <SkipOnError>
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.42} luminanceSmoothing={0.25} intensity={0.85} radius={0.72} />
      </EffectComposer>
    </SkipOnError>
  );
}
