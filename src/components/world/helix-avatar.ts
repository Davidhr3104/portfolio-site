/** The 3D Helix avatar: the cloud outline of the 2D mascot, a visor with eyes, and its DNA mark. */
import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";

/** Official desk palettes from @helix/ui: visor, deep, body, light. Same order as the showcase. */
export const DESK_AVATARS = [
  { name: "Leads", palette: ["#0b1b4a", "#1d4ed8", "#2563eb", "#38bdf8"] },
  { name: "Marketing", palette: ["#2e1005", "#c2410c", "#f97316", "#fdba74"] },
  { name: "Legal", palette: ["#0f172a", "#64748b", "#aab8cc", "#e2e8f0"] },
  { name: "Inbox", palette: ["#1e0b3a", "#6d28d9", "#8b5cf6", "#c4b5fd"] },
  { name: "Commerce", palette: ["#061e14", "#047857", "#10b981", "#6ee7b7"] },
  { name: "Real Estate", palette: ["#221a03", "#a16207", "#eab308", "#fde047"] },
  { name: "Social", palette: ["#2a0618", "#be185d", "#ec4899", "#f9a8d4"] },
  { name: "Data", palette: ["#081d24", "#0e7490", "#06b6d4", "#22d3ee"] },
  { name: "Video", palette: ["#2d1010", "#b91c1c", "#dc2626", "#f87171"] },
];
export const HUB_AVATAR = { name: "Hub", palette: ["#100a33", "#2e1065", "#8f3bff", "#c08bff"] };

/** Lobes of the 2D avatar on its 320 px canvas: x, y, radius. */
const LOBES = [
  [160, 108, 60],
  [106, 120, 45],
  [214, 120, 45],
  [92, 165, 47],
  [228, 165, 47],
  [118, 208, 43],
  [202, 208, 43],
  [160, 226, 45],
  [160, 162, 72],
];

function cloudGeometry(resolution: number) {
  const mc = new MarchingCubes(resolution, new THREE.MeshBasicMaterial(), false, false, 200000);
  mc.reset();
  const balls = LOBES.map(([x, y, r]) => [(x - 160) / 160, (165 - y) / 160, r / 160]);
  const n = mc.size;
  const h = n / 2;
  const k = 0.07;
  for (let z = 0; z < n; z++)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const px = (x - h) / h;
        const py = (y - h) / h;
        const pz = (z - h) / h;
        let d = 9;
        for (const [bx, by, r] of balls) {
          // smooth union, so the lobes stay readable instead of melting into one blob
          const e = Math.hypot(px - bx, py - by, pz * 1.08) - r;
          const q = Math.max(k - Math.abs(d - e), 0) / k;
          d = Math.min(d, e) - q * q * k * 0.25;
        }
        mc.field[z * n * n + y * n + x] = mc.isolation - d * 400;
      }
  mc.update();
  const count = mc.geometry.drawRange.count;
  if (!count) throw new Error("helix avatar body mesh is empty");
  const g = new THREE.BufferGeometry();
  for (const name of ["position", "normal"] as const) {
    const data = (mc.geometry.attributes[name].array as Float32Array).slice(0, count * 3);
    g.setAttribute(name, new THREE.BufferAttribute(data, 3));
  }
  mc.geometry.dispose();
  return g;
}

export function canvasTexture(width: number, height: number, draw: (x: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const x = canvas.getContext("2d");
  if (!x) throw new Error("2D canvas is not available");
  draw(x);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export type Avatar = {
  root: THREE.Group;
  head: THREE.Group;
  eyes: THREE.Group;
  happy: THREE.Group;
  dna: THREE.Group;
  color: THREE.Color;
};

/** Builds avatars that share one body mesh. `glow` adds the halo sprite (skipped on small devices). */
export function createAvatarFactory({ resolution, glow }: { resolution: number; glow: boolean }) {
  const body = cloudGeometry(resolution);

  // the Hub is violet on top and fades to silver along its bottom lobes
  const hubBody = body.clone();
  const positions = hubBody.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  const top = new THREE.Color("#8f3bff");
  const bottom = new THREE.Color("#cbd5e1");
  const mixed = new THREE.Color();
  for (let i = 0; i < positions.count; i++) {
    const k = THREE.MathUtils.smoothstep(-positions.getY(i), 0.05, 0.55);
    mixed.copy(top).lerp(bottom, k).toArray(colors, i * 3);
  }
  hubBody.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const probe = new THREE.Mesh(body, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const surfaceZ = (x: number, y: number) => {
    const ray = new THREE.Raycaster(new THREE.Vector3(x, y, 3), new THREE.Vector3(0, 0, -1));
    return ray.intersectObject(probe)[0]?.point.z ?? 0.4;
  };
  const faceZ = Math.max(surfaceZ(0, 0.125), surfaceZ(0.3, 0.125), surfaceZ(0, 0.38));
  const dnaZ = surfaceZ(0, -0.4);

  const white = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const halo = canvasTexture(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,.55)");
    g.addColorStop(0.5, "rgba(255,255,255,.14)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  });

  return function avatar(palette: string[], isHub = false): Avatar {
    const [visorColor, deep, main, light] = palette;
    const root = new THREE.Group();
    const head = new THREE.Group();
    root.add(head);

    const skin = new THREE.MeshPhysicalMaterial({
      color: isHub ? "#ffffff" : main,
      vertexColors: isHub,
      emissive: deep,
      emissiveIntensity: isHub ? 0.12 : 0.28,
      roughness: 0.38,
      clearcoat: 1,
      clearcoatRoughness: 0.22,
    });
    head.add(new THREE.Mesh(isHub ? hubBody : body, skin));

    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 32),
      new THREE.MeshPhysicalMaterial({ color: new THREE.Color(visorColor).multiplyScalar(0.35), roughness: 0.08, clearcoat: 1, metalness: 0.2 }),
    );
    visor.scale.set(0.475, 0.35, 0.2);
    visor.position.set(0, 0.125, faceZ - 0.09);
    const lightMaterial = new THREE.MeshBasicMaterial({ color: light, toneMapped: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 12, 80), lightMaterial);
    ring.scale.set(0.48, 0.355, 0.5);
    ring.position.set(0, 0.125, faceZ - 0.06);
    head.add(visor, ring);

    const eyes = new THREE.Group();
    const happy = new THREE.Group();
    happy.visible = false;
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.15, 8, 20), white);
      eye.scale.z = 0.5;
      eye.position.x = side * 0.125;
      eyes.add(eye);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.024, 10, 32, Math.PI), white);
      arc.position.set(side * 0.13, -0.04, 0);
      happy.add(arc);
    }
    eyes.position.set(0, 0.125, faceZ + 0.12);
    happy.position.copy(eyes.position);
    head.add(eyes, happy);

    const dna = new THREE.Group();
    for (const phase of [0, Math.PI]) {
      const points = Array.from({ length: 30 }, (_, i) => {
        const u = i / 29;
        const a = u * Math.PI * 2 + phase;
        return new THREE.Vector3(Math.cos(a) * 0.075, 0.11 - u * 0.22, Math.sin(a) * 0.075);
      });
      dna.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, 0.012, 8), lightMaterial));
      for (let i = 2; i < 30; i += 6) {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), white);
        bead.position.copy(points[i]);
        dna.add(bead);
      }
    }
    dna.position.set(0, -0.4, dnaZ + 0.07);
    head.add(dna);

    if (glow) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: halo, color: main, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      sprite.scale.set(3, 3, 1);
      sprite.position.z = -0.6;
      root.add(sprite);
    }

    return { root, head, eyes, happy, dna, color: new THREE.Color(main) };
  };
}
