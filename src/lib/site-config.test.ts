import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "./site-config";

describe("resolveSiteUrl never lets a deployed site point at localhost by accident", () => {
  it("uses the explicit NEXT_PUBLIC_SITE_URL first", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://davidherrera.dev", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe("https://davidherrera.dev");
  });
  it("falls back to the Vercel production domain, adding https", () => {
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "davidherrera-aurora.vercel.app" })).toBe("https://davidherrera-aurora.vercel.app");
  });
  it("only uses localhost when neither is set", () => {
    expect(resolveSiteUrl({})).toBe("http://localhost:3006");
  });
  it("drops a trailing slash so joined paths never get a double slash", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://davidherrera.dev/" })).toBe("https://davidherrera.dev");
  });
  it("ignores blank values", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "  ", VERCEL_PROJECT_PRODUCTION_URL: "" })).toBe("http://localhost:3006");
  });
});
