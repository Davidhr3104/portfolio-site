import { describe, expect, it } from "vitest";
import { pickWorldMode } from "./world-mode";

const good = { webgl: true, reducedMotion: false, width: 1440, cores: 8 };

describe("pickWorldMode decides how much 3D this device gets, and says why", () => {
  it("full on a capable desktop", () => {
    expect(pickWorldMode(good)).toMatchObject({ mode: "full", reason: "capable-device" });
  });
  it("falls back when WebGL is missing", () => {
    expect(pickWorldMode({ ...good, webgl: false })).toMatchObject({ mode: "fallback", reason: "no-webgl" });
  });
  it("falls back when the user asks for reduced motion, and that wins over everything", () => {
    expect(pickWorldMode({ ...good, reducedMotion: true })).toMatchObject({ mode: "fallback", reason: "reduced-motion" });
    expect(pickWorldMode({ ...good, webgl: false, reducedMotion: true }).reason).toBe("reduced-motion");
  });
  it("lite on a phone-sized screen", () => {
    expect(pickWorldMode({ ...good, width: 390 })).toMatchObject({ mode: "lite", reason: "small-screen" });
  });
  it("lite on a weak CPU", () => {
    expect(pickWorldMode({ ...good, cores: 2 })).toMatchObject({ mode: "lite", reason: "low-power" });
  });
  it("an unknown core count is not treated as weak", () => {
    expect(pickWorldMode({ ...good, cores: undefined }).mode).toBe("full");
  });
});
