import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { docs } from "@/lib/docs/components";
import { DocsNav } from "./docs-nav";

export const metadata = { title: { default: "Components", template: "%s | Opal UI" } };

export default function DocsLayout({ children }: LayoutProps<"/components">) {
  const order = ["Foundation", "Layout", "Data display", "Charts", "Navigation", "Inputs", "CRM", "Feedback", "Illustrations"];
  const groups = order.filter((g) => docs.some((d) => d.group === g));
  return (
    <div className="flex min-h-dvh w-full flex-col">
      <SmoothScroll />
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-[90rem] flex-1 gap-8 px-4 pb-16 sm:px-6">
        <aside className="thin-scroll sticky top-[88px] hidden max-h-[calc(100dvh-104px)] w-52 flex-none self-start overflow-y-auto pb-2 lg:block">
          <DocsNav groups={groups} items={docs.map(({ slug, title, group }) => ({ slug, title, group }))} />
        </aside>
        <main id="main" className="min-w-0 flex-1">
          <div className="pt-2 lg:hidden">
            <DocsNav variant="bar" groups={groups} items={docs.map(({ slug, title, group }) => ({ slug, title, group }))} />
          </div>
          {children}
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
