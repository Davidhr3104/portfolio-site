import type { Metadata } from "next";
import { N8nHub } from "@/components/n8n/N8nHub";
import { n8n, ui } from "@/data/n8n-catalog";

const title = ui("metaTitle", "en");
const description = ui("metaDescription", "en");
const image = n8n.systems[0].thumb;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/n8n" },
  openGraph: { title, description, type: "website", url: "/n8n", images: [{ url: `/n8n/${image}` }] },
  twitter: { card: "summary_large_image", title, description, images: [`/n8n/${image}`] },
};

export default function N8nPage() {
  return <N8nHub />;
}
