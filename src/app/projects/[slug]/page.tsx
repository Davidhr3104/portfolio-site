import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/data/projects";
import { ProjectCase } from "@/components/ProjectCase";

type Props = { params: Promise<{ slug: string }> };

const onDisk = (filename: string) => fs.existsSync(path.join(process.cwd(), "public", "projects", filename));

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const title = `${project.title.en} · David Herrera`;
  const description = project.description.en;
  const images = onDisk(project.image) ? [{ url: `/projects/${project.image}`, alt: project.imageAlt.en }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title, description, type: "article", url: `/projects/${project.slug}`, images },
    twitter: { card: "summary_large_image", title, description, images: images?.map((i) => i.url) },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  return (
    <ProjectCase
      project={project}
      hasImage={onDisk(project.image)}
      media={(project.gallery ?? []).filter((item) => onDisk(item.src))}
      prev={index > 0 ? { slug: projects[index - 1].slug, title: projects[index - 1].title } : null}
      next={index < projects.length - 1 ? { slug: projects[index + 1].slug, title: projects[index + 1].title } : null}
    />
  );
}
