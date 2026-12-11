export type Vec3 = [number, number, number];
export type Waypoint = { position: Vec3; look: Vec3 };

/**
 * Where the viewer is, as a fractional stop index: 1.5 means halfway between the
 * second and third section. Measured against the sections' real offsets so each
 * camera stop lands exactly on its section however tall the sections are.
 */
export function sectionProgress(scrollY: number, tops: number[]): number {
  if (tops.length < 2) return 0;
  const last = tops.length - 1;
  if (scrollY <= tops[0]) return 0;
  if (scrollY >= tops[last]) return last;
  for (let i = 0; i < last; i++) {
    const a = tops[i];
    const b = tops[i + 1];
    if (scrollY >= a && scrollY < b) {
      const span = b - a;
      return span > 0 ? i + (scrollY - a) / span : i;
    }
  }
  return last;
}

/** Smoothstep: the camera eases in and out, so it dwells near each stop. */
export function holdEase(f: number): number {
  const c = Math.min(1, Math.max(0, f));
  return c * c * (3 - 2 * c);
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function poseAt(index: number, waypoints: Waypoint[]): Waypoint {
  if (waypoints.length === 0) throw new Error("poseAt needs at least one waypoint");
  const last = waypoints.length - 1;
  const clamped = Math.min(last, Math.max(0, index));
  const i = Math.min(last - 1, Math.floor(clamped));
  if (last === 0) return { position: [...waypoints[0].position], look: [...waypoints[0].look] };
  const t = holdEase(clamped - i);
  const a = waypoints[i];
  const b = waypoints[i + 1];
  if (clamped >= last) return { position: [...b.position], look: [...b.look] };
  return { position: mix(a.position, b.position, t), look: mix(a.look, b.look, t) };
}
