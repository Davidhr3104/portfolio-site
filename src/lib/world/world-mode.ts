export type WorldMode = "full" | "lite" | "fallback";
export type WorldReason = "capable-device" | "no-webgl" | "reduced-motion" | "small-screen" | "low-power";

export type DeviceInfo = {
  webgl: boolean;
  reducedMotion: boolean;
  width: number;
  /** navigator.hardwareConcurrency; undefined when the browser does not say. */
  cores?: number;
};

const SMALL_SCREEN = 768;
const LOW_POWER_CORES = 4;

/** How much 3D this device gets. The reason is always returned so it can be shown, never guessed at. */
export function pickWorldMode(d: DeviceInfo): { mode: WorldMode; reason: WorldReason } {
  if (d.reducedMotion) return { mode: "fallback", reason: "reduced-motion" };
  if (!d.webgl) return { mode: "fallback", reason: "no-webgl" };
  if (d.width < SMALL_SCREEN) return { mode: "lite", reason: "small-screen" };
  if (d.cores !== undefined && d.cores < LOW_POWER_CORES) return { mode: "lite", reason: "low-power" };
  return { mode: "full", reason: "capable-device" };
}
