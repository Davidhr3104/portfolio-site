"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useLocale } from "@/components/LocaleProvider";
import { createAvatarFactory, DESK_AVATARS, HUB_AVATAR } from "./helix-avatar";
import { createHelixProps } from "./helix-props";
import type { WorldMode } from "@/lib/world/world-mode";
import {
  DESK_COUNT,
  INTRO_STEPS,
  isNarrow,
  modeAt,
  placeAvatar,
  stageCenter,
  stepHeight,
  stepIndex,
  HUB,
  WORK_COUNT,
  workAvatar,
  celebrate,
  CELEBRATION_SECONDS,
} from "@/lib/world/helix-stage";

/**
 * The Helix family as a fixed backdrop: it follows the page scroll, one formation per section.
 * Loaded on demand, only in the browser, only when the device can run it.
 */
export default function HelixScene({
  mode,
  onLost,
  onReady,
}: {
  mode: Exclude<WorldMode, "fallback">;
  onLost: () => void;
  onReady: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const { t } = useLocale();
  const copy = useRef(t.helix.leads);
  const redraw = useRef<((next: typeof copy.current) => void) | null>(null);
  const callbacks = useRef({ onLost, onReady });

  useEffect(() => {
    callbacks.current = { onLost, onReady };
  }, [onLost, onReady]);

  useEffect(() => {
    copy.current = t.helix.leads;
    redraw.current?.(t.helix.leads);
  }, [t]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const lite = mode === "lite";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // A failure here is thrown to the error boundary in World3D, which logs it and falls back.
    const renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.25 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const lost = (event: Event) => {
      event.preventDefault();
      callbacks.current.onLost();
    };
    renderer.domElement.addEventListener("webglcontextlost", lost);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    const camera = new THREE.PerspectiveCamera(35, 1, 10, 8000);
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-1, 1.4, 2);
    const rim = new THREE.DirectionalLight(0x6b97ff, 2.2);
    rim.position.set(1.5, -0.4, -1);
    scene.add(key, rim);

    const factory = createAvatarFactory({ resolution: lite ? 56 : 80, glow: !lite });
    const desks = DESK_AVATARS.map((d) => factory(d.palette));
    const hub = factory(HUB_AVATAR.palette, true);
    const avatars = [...desks, hub];
    const names = [...DESK_AVATARS, HUB_AVATAR].map((d) => d.name);
    const labels = avatars.map((a, i) => {
      scene.add(a.root);
      const label = document.createElement("span");
      label.textContent = names[i];
      label.className = "helix-label";
      el.appendChild(label);
      return label;
    });
    // the avatar's own colour washing over the screen, as in the approved mockup
    const tint = document.createElement("div");
    tint.className = "helix-tint";
    el.appendChild(tint);
    // seconds since a message was sent through the contact form
    let party = Infinity;
    const sent = avatars.map(() => false);
    const messageSent = () => {
      party = 0;
      props.explode(hub);
    };
    window.addEventListener("helix:message-sent", messageSent);
    const props = createHelixProps(scene, desks, hub, copy.current, lite);
    redraw.current = props.setCopy;

    let W = 0;
    let H = 0;
    let depth = 1;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setSize(W, H);
      camera.aspect = W / H;
      depth = H / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.position.z = depth;
      camera.updateProjectionMatrix();
    };
    resize();
    const toWorld = (px: number, py: number, z: number) =>
      new THREE.Vector3(((px - W / 2) * (depth - z)) / depth, ((H / 2 - py) * (depth - z)) / depth, z);

    // unknown until the pointer moves, so the view starts centred
    let mouseX = NaN;
    let mouseY = NaN;
    const pointer = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("pointermove", pointer, { passive: true });

    const current = avatars.map(() => ({ px: W / 2, py: H / 2, z: 0, s: 0.001, jump: 0 }));
    const spin = avatars.map(() => 0);
    let shownStep = -1;
    let shownFocus = -1;
    let pendingBurst: { avatar: (typeof avatars)[number]; in: number } | null = null;
    let orbit = 0;
    let clock = 0;
    let intro = still ? 1 : 0;
    let last = performance.now();
    let ready = false;
    let reported = false;
    const rectOf = (id: string) => document.getElementById(id)?.getBoundingClientRect() ?? null;

    renderer.setAnimationLoop((now) => {
      const dt = Math.min(Math.max(now - last, 0), 50) / 1000;
      last = now;
      // A hidden or not yet laid out window measures 0 x 0: drawing then would leave NaN in the
      // camera and the avatars for good. Wait for a real size.
      if (!window.innerWidth || !window.innerHeight) return;
      if (window.innerWidth !== W || window.innerHeight !== H) resize();
      if (!still) clock += dt;
      intro = Math.min(1, intro + dt / 1.8);

      const rects = {
        hero: rectOf("top"),
        intro: rectOf("helix"),
        work: rectOf("helix-work"),
        contact: rectOf("contact"),
      };
      const stage = modeAt(rects, H);
      const step = stage === "intro" && rects.intro ? stepIndex(rects.intro.top, stepHeight("intro", H), INTRO_STEPS) : -1;
      const focus = stage === "work" && rects.work ? stepIndex(rects.work.top, stepHeight("work", H), WORK_COUNT) : -1;
      const floor = document.querySelector("footer")?.getBoundingClientRect().top;
      party += dt;
      // below the fold the family stays in the back so the text reads first
      el.style.opacity = stage === "rest" && party >= CELEBRATION_SECONDS ? "0.3" : "1";
      if (!still) orbit += (dt / (stage === "intro" ? 45 : 100)) * Math.PI * 2;

      if (step >= 0 && step !== shownStep) {
        spin[DESK_COUNT] = still ? 0 : Math.PI * 2;
        if (step === 4 && !still) props.explode(hub);
      }
      shownStep = step;
      if (focus >= 0 && focus !== shownFocus && !still) {
        const forward = workAvatar(focus);
        spin[forward] = Math.PI * 2;
        pendingBurst = { avatar: forward === HUB ? hub : desks[forward], in: 0.38 };
      }
      shownFocus = focus;
      const lit = focus >= 0 ? (workAvatar(focus) === HUB ? hub : desks[workAvatar(focus)]) : step >= 0 ? hub : null;
      if (lit) tint.style.setProperty("--c", `#${lit.color.getHexString()}`);
      tint.style.opacity = focus >= 0 ? "0.22" : step >= 0 ? "0.14" : "0";
      if (pendingBurst && (pendingBurst.in -= dt) <= 0) {
        props.explode(pendingBurst.avatar);
        pendingBurst = null;
      }

      const narrow = isNarrow(W);
      const lookX = Number.isNaN(mouseX) ? W / 2 : mouseX;
      const lookY = Number.isNaN(mouseY) ? H / 2 : mouseY;
      avatars.forEach((a, i) => {
        const target = placeAvatar(i, {
          mode: stage,
          step: Math.max(step, 0),
          focus: Math.max(focus, 0),
          W,
          H,
          t: orbit,
          clock,
          scrollY: window.scrollY,
          heroTop: rects.hero?.top ?? 0,
          contactTop: rects.contact?.top ?? 0,
          floor,
          still,
        });
        if (target.invalid && !reported) {
          reported = true;
          console.error("[world] unusable screen size, the avatars are at rest", { W, H });
        }
        const c = current[i];
        // on the first frames the desks fly in one by one
        const ease = still ? 1 : 1 - Math.exp(-dt * (intro < 1 ? 2.2 + (DESK_COUNT - i) * 0.25 : 5));
        c.px += (target.px - c.px) * ease;
        c.py += (target.py - c.py) * ease;
        c.z += (target.z - c.z) * ease;
        c.s += (target.s - c.s) * ease;
        const cheer = celebrate(i, party);
        sent[i] = cheer.check;
        c.jump += (target.jumpY + cheer.jumpY - c.jump) * Math.min(1, dt * 14);

        const bob = still ? 0 : Math.sin(clock * 1.4 + i) * (stage === "intro" && step > 1 ? 2 : 6);
        a.root.position.copy(toWorld(c.px, c.py + c.jump + bob, c.z));
        a.root.scale.setScalar(c.s);
        a.root.rotation.z = still ? 0 : Math.sin(clock * 0.9 + i * 1.7) * 0.06;
        spin[i] = Math.max(0, spin[i] - dt * 7);
        a.root.rotation.y = spin[i] + target.flip + cheer.flip;
        const yaw = Math.max(-0.65, Math.min(0.65, (lookX - c.px) / 500)) + (still ? 0 : Math.sin(clock * 0.7 + i * 2) * 0.12);
        a.head.rotation.y += (yaw - a.head.rotation.y) * 0.12;
        a.head.rotation.x += (Math.max(-0.4, Math.min(0.4, (lookY - c.py) / 700)) - a.head.rotation.x) * 0.12;
        a.head.rotation.z = target.lean;
        a.happy.visible = target.smile || cheer.check;
        a.eyes.visible = !a.happy.visible;
        a.eyes.scale.y = !still && (clock + i * 0.73) % 4.6 < 0.13 ? 0.1 : 1;
        if (!still) a.dna.rotation.y += dt * (target.smile ? 6 : 1.8);

        const size = (c.s * depth) / (depth - c.z);
        labels[i].style.transform = `translate(-50%, 0) translate(${c.px}px, ${c.py + size * 0.82}px)`;
        labels[i].style.opacity = target.label ? "1" : "0";
      });

      props.update({ step, dt, clock, still, narrow, W, H, center: stageCenter(W, H), toWorld, screen: current, sent });

      camera.position.x += ((lookX / W - 0.5) * 60 - camera.position.x) * 0.04;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        callbacks.current.onReady();
      }
    });

    return () => {
      renderer.setAnimationLoop(null);
      redraw.current = null;
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("helix:message-sent", messageSent);
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        for (const material of [mesh.material].flat()) material?.dispose();
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.replaceChildren();
    };
  }, [mode]);

  return <div ref={host} className="absolute inset-0 transition-opacity duration-700" />;
}
