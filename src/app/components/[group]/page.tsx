import Link from "next/link";
import { notFound } from "next/navigation";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import { RiseText } from "@/registry/opal/rise-text";
import { docs, GROUPS, groupFromSlug, groupSlug } from "@/lib/docs/components";
import { badgeFor } from "@/lib/docs/badges";
import { ComponentCard } from "@/components/site/component-card";

export function generateStaticParams() {
  return GROUPS.map((g) => ({ group: groupSlug(g) }));
}

export async function generateMetadata({ params }: PageProps<"/components/[group]">) {
  const g = groupFromSlug((await params).group);
  if (!g) return {};
  return { title: `${g} components`, description: `Opal UI ${g.toLowerCase()} components for React dashboards: live previews, props and one line installs.`, alternates: { canonical: `/components/${groupSlug(g)}` } };
}

export default async function GroupPage({ params }: PageProps<"/components/[group]">) {
  const g = groupFromSlug((await params).group);
  if (!g) notFound();
  const list = docs.filter((d) => d.group === g);
  return (
    <article className="grid gap-8 pt-6">
      <header className="grid gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/components/browse" className="hover:text-ink">Components</Link>
          <CaretRight className="size-3.5 rtl:rotate-180" />
          <span className="text-ink">{g}</span>
        </nav>
        <RiseText as="h1" text={g} className="text-5xl font-semibold leading-none tracking-[-0.015em]" />
        <p className="text-lg text-muted-foreground">{list.length} {list.length === 1 ? "component" : "components"}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((d, i) => (
          <li key={d.slug}>
            <ComponentCard d={d} badge={badgeFor(d)} priority={i < 3} />
          </li>
        ))}
      </ul>
    </article>
  );
}
