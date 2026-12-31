import { RiseText } from "@/registry/opal/rise-text";
import { docs, GROUPS } from "@/lib/docs/components";
import { badgeFor, lastChange } from "@/lib/docs/badges";
import { ComponentCard } from "@/components/site/component-card";
import { Browse } from "./browse";

export const metadata = {
  title: "Browse all components",
  description: `All ${docs.length} Opal UI React components for dashboards and CRM apps. Search, filter by group and see what is new.`,
  alternates: { canonical: "/components/browse" },
};

export default function BrowsePage() {
  const rows = docs.map((d) => ({ d, badge: badgeFor(d), changed: lastChange(d) }));
  const cards = Object.fromEntries(rows.map((r, i) => [r.d.slug, <ComponentCard key={r.d.slug} d={r.d} badge={r.badge} priority={i < 6} />]));
  return (
    <article className="grid gap-8 pt-6">
      <header className="grid gap-3">
        <RiseText as="h1" text="Components" className="text-5xl font-semibold leading-none tracking-[-0.015em]" />
        <p className="max-w-[680px] text-lg text-muted-foreground text-pretty">
          {docs.length} React components for dashboards and CRM apps. Search by name, filter by group, or see what is new.
        </p>
      </header>
      <Browse rows={rows} groups={GROUPS.filter((g) => docs.some((d) => d.group === g))} cards={cards} />
    </article>
  );
}
