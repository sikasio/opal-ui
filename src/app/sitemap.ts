import type { MetadataRoute } from "next";
import { docPath, docs, GROUPS, groupSlug } from "@/lib/docs/components";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly" as const, priority });
  return [
    page("/", 1),
    page("/components", 0.9),
    page("/components/installation", 0.9),
    page("/components/mcp", 0.9),
    page("/components/right-to-left", 0.8),
    page("/components/font", 0.8),
    page("/components/browse", 0.9),
    page("/components/whats-new", 0.7),
    ...GROUPS.map((g) => page(`/components/${groupSlug(g)}`, 0.7)),
    ...docs.map((d) => page(docPath(d), 0.8)),
    page("/templates", 0.7),
    page("/templates/sales", 0.6),
  ];
}
