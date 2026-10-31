import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { N8nSystemPage } from "@/components/n8n/N8nSystemPage";
import { findSystem, n8n } from "@/data/n8n-catalog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return n8n.systems.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const system = findSystem(slug);
  if (!system) return {};
  const title = `${system.name} · David Herrera`;
  const description = system.pitch.en;
  const images = [{ url: `/n8n/${system.thumb}`, alt: system.problem.en }];
  return {
    title,
    description,
    alternates: { canonical: `/n8n/${system.slug}` },
    openGraph: { title, description, type: "article", url: `/n8n/${system.slug}`, images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

export default async function N8nSystemRoute({ params }: Props) {
  const { slug } = await params;
  const system = findSystem(slug);
  if (!system) notFound();
  return <N8nSystemPage system={system} />;
}
