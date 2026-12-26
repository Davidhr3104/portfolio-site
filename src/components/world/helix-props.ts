/** The things that appear around the avatars in each intro step, plus the sky and the bursts. */
import * as THREE from "three";
import { canvasTexture, type Avatar } from "./helix-avatar";
import { isShort } from "@/lib/world/helix-stage";
import type { Dictionary } from "@/lib/i18n/translations";

export type ToWorld = (px: number, py: number, z: number) => THREE.Vector3;

export type PropsFrame = {
  /** Intro step, or -1 outside the intro. */
  step: number;
  dt: number;
  clock: number;
  still: boolean;
  narrow: boolean;
  W: number;
  H: number;
  center: { x: number; y: number };
  toWorld: ToWorld;
  /** Where each avatar is on screen right now. */
  screen: { px: number; py: number; s: number; jump: number }[];
  /** Which avatars (desks, then the Hub) wear a check for a sent message. */
  sent: boolean[];
};

const LEAD_NAMES = ["Dana Ruiz", "Maya Chen", "Alex Moreno"];
const LEAD_SCORES = [92, 64, 12];
const LEAD_COLORS = ["#22c55e", "#f59e0b", "#64748b"];
/** Where each card starts before they get ranked. */
const UNRANKED = [1, 2, 0];

function badge(background: string, sign: "ok" | "ask") {
  return canvasTexture(128, 128, (x) => {
    x.fillStyle = background;
    x.beginPath();
    x.arc(64, 64, 58, 0, 7);
    x.fill();
    x.strokeStyle = x.fillStyle = "#fff";
    x.lineWidth = 13;
    x.lineCap = x.lineJoin = "round";
    if (sign === "ok") {
      x.beginPath();
      x.moveTo(36, 66);
      x.lineTo(56, 86);
      x.lineTo(94, 44);
      x.stroke();
    } else {
      x.font = "700 78px system-ui";
      x.textAlign = "center";
      x.fillText("?", 64, 92);
    }
  });
}

function leadCard(i: number, copy: Dictionary["helix"]["leads"]) {
  return canvasTexture(640, 148, (x) => {
    const color = LEAD_COLORS[i];
    x.fillStyle = "#111629";
    x.strokeStyle = color;
    x.lineWidth = 3;
    x.beginPath();
    x.roundRect(3, 3, 634, 142, 22);
    x.fill();
    x.stroke();
    x.fillStyle = color;
    x.beginPath();
    x.arc(72, 74, 44, 0, 7);
    x.fill();
    x.fillStyle = "#05060b";
    x.font = "700 38px system-ui";
    x.textAlign = "center";
    x.fillText(String(LEAD_SCORES[i]), 72, 88);
    x.textAlign = "left";
    x.fillStyle = "#fff";
    x.font = "700 34px system-ui";
    x.fillText(LEAD_NAMES[i], 138, 64);
    x.fillStyle = "#aab1c5";
    x.font = "23px system-ui";
    x.fillText(copy.reasons[i], 138, 108, 480);
    x.textAlign = "right";
    x.fillStyle = color;
    x.font = "600 23px system-ui";
    x.fillText(`${copy.tags[i]} · ${copy.example}`, 612, 58);
  });
}

export function createHelixProps(
  scene: THREE.Scene,
  desks: Avatar[],
  hub: Avatar,
  copy: Dictionary["helix"]["leads"],
  lite: boolean,
) {
  const sprite = (map: THREE.Texture) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false }));
    s.renderOrder = 5;
    s.visible = false;
    scene.add(s);
    return s;
  };

  const okTexture = badge("#10b981", "ok");
  const askTexture = badge("#f59e0b", "ask");
  const badges = desks.map(() => sprite(okTexture));
  const bigOk = sprite(okTexture);
  const sentMarks = [...desks, hub].map(() => sprite(okTexture));

  const docTexture = canvasTexture(96, 128, (x) => {
    x.fillStyle = "#eef2ff";
    x.beginPath();
    x.roundRect(4, 4, 88, 120, 10);
    x.fill();
    x.fillStyle = "#8ea2d8";
    for (let i = 0; i < 6; i++) x.fillRect(16, 22 + i * 16, i % 2 ? 46 : 64, 7);
  });
  const docs = Array.from({ length: lite ? 9 : 27 }, () => sprite(docTexture));

  const scan = sprite(
    canvasTexture(64, 8, (x) => {
      const g = x.createLinearGradient(0, 0, 64, 0);
      g.addColorStop(0, "rgba(56,189,248,0)");
      g.addColorStop(0.5, "rgba(186,230,253,.95)");
      g.addColorStop(1, "rgba(56,189,248,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 8);
    }),
  );
  scan.material.blending = THREE.AdditiveBlending;

  const cards = LEAD_NAMES.map((_, i) => sprite(leadCard(i, copy)));
  const cardPositions: ({ x: number; y: number } | null)[] = cards.map(() => null);
  let rankTime = 0;

  const dot = new THREE.SphereGeometry(1, 10, 8);
  const beams = desks.map((desk) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
    const material = new THREE.LineBasicMaterial({ color: desk.color, transparent: true, opacity: 0, depthWrite: false });
    const line = new THREE.Line(geometry, material);
    line.frustumCulled = false;
    scene.add(line);
    const pulseMaterial = new THREE.MeshBasicMaterial({ color: desk.color, transparent: true, toneMapped: false });
    const pulses = [0, 1, 2].map(() => {
      const mesh = new THREE.Mesh(dot, pulseMaterial);
      mesh.visible = false;
      scene.add(mesh);
      return mesh;
    });
    return { line, material, pulseMaterial, pulses };
  });

  const stars = new THREE.BufferGeometry();
  stars.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      Array.from({ length: lite ? 200 : 500 }, () => [
        (Math.random() - 0.5) * 4000,
        (Math.random() - 0.5) * 2600,
        -500 - Math.random() * 1500,
      ]).flat(),
      3,
    ),
  );
  const sky = new THREE.Points(stars, new THREE.PointsMaterial({ color: 0x8fa6e8, size: 3, transparent: true, opacity: 0.55 }));
  scene.add(sky);

  const particles = lite ? 50 : 140;
  const burstPositions = new Float32Array(particles * 3);
  const velocities = Array.from({ length: particles }, () => new THREE.Vector3());
  const burstGeometry = new THREE.BufferGeometry();
  burstGeometry.setAttribute("position", new THREE.BufferAttribute(burstPositions, 3));
  const burstMaterial = new THREE.PointsMaterial({ size: 5, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const burst = new THREE.Points(burstGeometry, burstMaterial);
  burst.frustumCulled = false;
  scene.add(burst);

  function explode(from: Avatar) {
    burstMaterial.color.copy(from.color);
    burstMaterial.opacity = 1;
    for (let i = 0; i < particles; i++) {
      from.root.position.toArray(burstPositions, i * 3);
      velocities[i].randomDirection().multiplyScalar(140 + Math.random() * 420);
    }
  }

  let confetti = 0;

  function update(f: PropsFrame) {
    const { step, dt, clock, still, narrow, center, toWorld } = f;

    beams.forEach((beam, i) => {
      const want = step < 0 ? 0 : [0.35, 0.55, 0, 0, 0.2][step];
      beam.material.opacity += (want - beam.material.opacity) * Math.min(1, dt * 7);
      const from = hub.root.position;
      const to = desks[i].root.position;
      const attribute = beam.line.geometry.attributes.position as THREE.BufferAttribute;
      from.toArray(attribute.array, 0);
      to.toArray(attribute.array, 3);
      attribute.needsUpdate = true;
      beam.pulseMaterial.opacity = Math.min(1, beam.material.opacity * 2);
      beam.pulses.forEach((pulse, j) => {
        const u = still ? 0.5 : (clock * 0.4 + j / 3 + i * 0.11) % 1;
        pulse.visible = step === 0 && beam.pulseMaterial.opacity > 0.03;
        pulse.position.lerpVectors(from, to, u);
        pulse.scale.setScalar((narrow ? 2.4 : 4) * (1 + Math.sin(u * Math.PI)));
      });
    });

    docs.forEach((doc, j) => {
      const i = j % desks.length;
      const u = still ? 0.5 : (clock * 0.55 + Math.floor(j / desks.length) / 3 + i * 0.07) % 1;
      doc.visible = step === 1;
      if (!doc.visible) return;
      doc.position.lerpVectors(desks[i].root.position, hub.root.position, u * u * (3 - 2 * u));
      doc.position.y += Math.sin(u * Math.PI) * (narrow ? 20 : 50);
      doc.position.z += 80;
      const w = (narrow ? 11 : 22) * (1 - u * 0.6);
      doc.scale.set(w, w * 1.33, 1);
      doc.material.rotation = (u - 0.5) * 1.6;
      doc.material.opacity = Math.min(1, u * 5, (1 - u) * 4);
    });

    const sweep = still ? 1 : (clock % 4) / 3;
    const cycle = still ? 0 : Math.floor(clock / 4);
    const half = narrow ? 150 : 250;
    const scanX = center.x - half + Math.min(1, sweep) * half * 2;
    scan.visible = step === 2 && sweep < 1;
    if (scan.visible) {
      scan.position.copy(toWorld(scanX, center.y + (narrow ? 30 : 55), 90));
      scan.scale.set(narrow ? 40 : 70, narrow ? 250 : 440, 1);
    }
    badges.forEach((mark, i) => {
      const at = f.screen[i];
      mark.visible = step === 2 && at.px < scanX;
      if (!mark.visible) return;
      const unsure = i === (cycle * 4 + 1) % desks.length;
      mark.material.map = unsure ? askTexture : okTexture;
      const size = (narrow ? 18 : 30) * (1 + Math.max(0, 0.5 - (scanX - at.px) / (half * 0.5)));
      mark.position.copy(desks[i].root.position);
      mark.position.x += at.s * 0.62;
      mark.position.y += at.s * 0.58;
      mark.position.z += 100;
      mark.scale.set(size, size, 1);
      if (unsure && !still) desks[i].head.rotation.z = Math.sin(clock * 9) * 0.16;
    });

    rankTime = step === 3 ? rankTime + dt : 0;
    cards.forEach((card, j) => {
      card.visible = step === 3;
      if (!card.visible) {
        cardPositions[j] = null;
        return;
      }
      const short = isShort(f.W, f.H);
      const width = short ? f.W * 0.66 : narrow ? f.W * 0.76 : 430;
      const height = (width * 148) / 640;
      const ranked = still || rankTime % 6 > 1.4;
      const rank = ranked ? j : UNRANKED[j];
      const x = (narrow ? f.W / 2 + 24 : center.x) + (ranked && j === 0 ? 0 : narrow ? 6 : 18);
      const y = (short ? 128 : narrow ? 164 : center.y - 110) + rank * (height + (narrow ? 8 : 16));
      const current = cardPositions[j] ?? { x: still ? x : x + 260, y };
      const ease = still ? 1 : 1 - Math.exp(-dt * 7);
      current.x += (x - current.x) * ease;
      current.y += (y - current.y) * ease;
      cardPositions[j] = current;
      const grow = ranked && j === 0 ? 1.06 : 1;
      card.position.copy(toWorld(current.x, current.y, 0));
      card.scale.set(width * grow, height * grow, 1);
      card.material.opacity = ranked && j === 2 ? 0.6 : 1;
    });

    bigOk.visible = step === 4;
    if (bigOk.visible) {
      const size = (narrow ? 40 : 76) * (1 + (still ? 0 : Math.sin(clock * 4) * 0.08));
      const at = f.screen[desks.length];
      bigOk.position.copy(hub.root.position);
      bigOk.position.x += at.s * 0.7;
      bigOk.position.y += at.s * 0.62;
      bigOk.position.z += 120;
      bigOk.scale.set(size, size, 1);
      confetti -= dt;
      if (confetti <= 0 && !still) {
        explode(desks[Math.floor(Math.random() * desks.length)]);
        confetti = 1.1;
      }
    }

    if (burstMaterial.opacity > 0) {
      burstMaterial.opacity = Math.max(0, burstMaterial.opacity - dt * 0.9);
      for (let i = 0; i < particles; i++) {
        velocities[i].multiplyScalar(1 - dt * 2.2);
        burstPositions[i * 3] += velocities[i].x * dt;
        burstPositions[i * 3 + 1] += velocities[i].y * dt;
        burstPositions[i * 3 + 2] += velocities[i].z * dt;
      }
      burstGeometry.attributes.position.needsUpdate = true;
    }

    sentMarks.forEach((mark, i) => {
      mark.visible = f.sent[i];
      if (!mark.visible) return;
      const at = f.screen[i];
      const size = Math.max(narrow ? 16 : 26, at.s * 0.55);
      // placed in screen terms, on the side facing the middle, so edge avatars keep theirs in view
      const inward = at.px > f.W / 2 ? -1 : 1;
      mark.position.copy(toWorld(at.px + inward * at.s * 0.62, at.py + at.jump - at.s * 0.58, 0));
      mark.scale.set(size, size, 1);
    });

    sky.rotation.z = clock * 0.006;
  }

  return {
    update,
    explode,
    /** Redraws the lead cards after a language change. */
    setCopy(next: Dictionary["helix"]["leads"]) {
      cards.forEach((card, i) => {
        card.material.map?.dispose();
        card.material.map = leadCard(i, next);
        card.material.needsUpdate = true;
      });
    },
  };
}
