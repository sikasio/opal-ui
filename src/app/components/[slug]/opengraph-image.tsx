import { docs } from "@/lib/docs/components";
import { ogCard, ogSize } from "@/lib/og/card";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "An Opal UI component";

export function generateStaticParams() {
  return docs.map((d) => ({ slug: d.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = docs.find((x) => x.slug === slug);
  return ogCard({ eyebrow: d ? `${d.group} · React component` : "React component", title: d?.title ?? "Opal UI", sub: d?.description ?? "" });
}
