import type { MetadataRoute } from "next";
import { docs } from "@/lib/docs/components";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly" as const, priority });
  return [
    page("/", 1),
    page("/components", 0.9),
    page("/components/installation", 0.9),
    page("/components/mcp", 0.9),
    ...docs.map((d) => page(`/components/${d.slug}`, 0.8)),
    page("/templates", 0.7),
    page("/templates/sales", 0.6),
  ];
}
