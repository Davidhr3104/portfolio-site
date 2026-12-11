// The canonical site URL. sitemap.xml, robots.txt, canonical URLs, Open Graph and
// structured data all depend on it being the real, final address.
//
// Order: an explicit NEXT_PUBLIC_SITE_URL (set it once there is a custom domain),
// then the Vercel production domain that Vercel exposes at build time, and only
// then localhost for local development.
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;
  return "http://localhost:3006";
}

export const SITE_URL = resolveSiteUrl(process.env);
