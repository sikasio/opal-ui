import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { docs, GROUPS } from "@/lib/docs/components";
import { badgeFor } from "@/lib/docs/badges";
import { DocsMenu, DocsNav } from "./docs-nav";

export const metadata = { title: { default: "Components", template: "%s | Opal UI" } };

export default function DocsLayout({ children }: LayoutProps<"/components">) {
  const groups = GROUPS.filter((g) => docs.some((d) => d.group === g));
  const items = docs.map(({ slug, title, group, added, updates }) => ({ slug, title, group, badge: badgeFor({ added, updates }) }));
  return (
    <div className="flex min-h-dvh w-full flex-col">
      <SmoothScroll />
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-[90rem] flex-1 gap-8 px-4 pb-16 sm:px-6">
        <aside className="sticky top-[88px] hidden w-64 flex-none self-start pb-2 lg:block">
          <DocsNav groups={groups} items={items} />
        </aside>
        <main id="main" className="min-w-0 flex-1">
          <div className="pt-2 lg:hidden">
            <DocsMenu groups={groups} items={items} />
          </div>
          {children}
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
