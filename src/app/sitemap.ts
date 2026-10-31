import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";
import { projects } from "@/data/projects";
import { n8n } from "@/data/n8n-catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...projects.map((p) => ({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/n8n`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
    ...n8n.systems.map((s) => ({
      url: `${SITE_URL}/n8n/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: `${SITE_URL}/notes`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
