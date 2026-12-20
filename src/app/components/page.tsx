import Link from "next/link";
import { ArrowRight, DownloadSimple, Sparkle, Translate, Palette, Code, Layout } from "@phosphor-icons/react/dist/ssr";
import { RiseText } from "@/registry/opal/rise-text";
import { docs } from "@/lib/docs/components";
import { docIcon } from "@/lib/docs/icons";

export const metadata = {
  title: "Introduction",
  description: "Opal UI is a free, open source kit of React components for CRM and admin dashboards, by Sikasio. KPI tiles, charts, tables, pipeline board, toasts, drawers and flow diagrams, installed with the shadcn CLI.",
  alternates: { canonical: "/components" },
};

const order = ["Foundation", "Layout", "Data display", "Charts", "Navigation", "Inputs", "CRM", "Feedback", "Illustrations"];

const facts = [
  { icon: Code, tone: "tile-sky", title: "Code you own", body: "Components are copied into your project with the shadcn CLI. Change anything." },
  { icon: Translate, tone: "tile-mint", title: "Right to left", body: "Arabic and other RTL languages work out of the box, charts and motion included." },
  { icon: Palette, tone: "tile-lemon", title: "Six palettes", body: "Light and dark, picked with one attribute on the html element." },
  { icon: Sparkle, tone: "tile-coral", title: "Ready for AI", body: "An MCP server teaches your assistant the real props and design rules." },
];

export default function Introduction() {
  const groups = order.filter((g) => docs.some((d) => d.group === g));
  return (
    <article className="grid max-w-3xl gap-12 pt-6">
      <header className="grid gap-4">
        <p className="text-sm font-semibold text-primary">Get started</p>
        <RiseText text="Introduction" className="text-5xl font-semibold leading-none tracking-[-0.03em]" />
        <p className="max-w-[680px] text-lg text-muted-foreground text-pretty">
          Opal UI is a free, open source kit of React components for CRM and admin dashboards, made by Sikasio. It
          gives you glassy, colourful building blocks: KPI tiles, charts, tables, a pipeline board, toasts, drawers
          and live flow diagrams. Built with React 19, Tailwind CSS 4 and Motion.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link href="/components/installation" className="inline-flex items-center gap-2 rounded-full bg-pill px-4 py-2 text-sm font-semibold text-on-pill transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.98]">
            <DownloadSimple className="size-4" weight="bold" />
            Install Opal
          </Link>
          <Link href="/components/mcp" className="inline-flex items-center gap-2 rounded-full bg-glass-2 px-4 py-2 text-sm font-semibold text-ink shadow-[inset_0_0_0_1px_var(--op-line)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.98]">
            <Sparkle className="size-4" weight="duotone" />
            Use with AI
          </Link>
        </div>
      </header>

      <section aria-label="Why Opal" className="grid gap-3 sm:grid-cols-2">
        {facts.map((f) => (
          <div key={f.title} className={`tile ${f.tone} grid gap-2 p-5`}>
            <f.icon className="size-6" weight="duotone" />
            <p className="font-semibold">{f.title}</p>
            <p className="text-sm opacity-80">{f.body}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">How it works</h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {[
            ["Add the theme", "One command adds Opal's colours, glass and motion to your styles."],
            ["Add components", "Each one is a single command and lands in components/ui."],
            ["Build your screens", "Mix them on a page, or start from a template."],
          ].map(([t, b], i) => (
            <li key={t} className="pane grid content-start gap-1.5 p-5">
              <span className="num text-sm font-semibold text-faint">0{i + 1}</span>
              <span className="font-semibold">{t}</span>
              <span className="text-sm text-muted-foreground">{b}</span>
            </li>
          ))}
        </ol>
        <Link href="/templates" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-ink">
          <Layout className="size-4" weight="duotone" />
          See the templates
          <ArrowRight className="size-4 rtl:rotate-180" />
        </Link>
      </section>

      <section id="all" className="grid scroll-mt-28 gap-8">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">All components</h2>
        {groups.map((g) => (
          <div key={g} className="grid gap-3">
            <h3 className="text-sm font-semibold text-faint">{g}</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {docs
                .filter((d) => d.group === g)
                .map((d) => {
                  const I = docIcon[d.slug];
                  return (
                    <li key={d.slug}>
                      <Link href={`/components/${d.slug}`} className="pane group flex h-full gap-3 p-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5">
                        {I && (
                          <span className="well grid size-10 flex-none place-items-center rounded-[14px] text-primary">
                            <I className="size-5" weight="duotone" />
                          </span>
                        )}
                        <span className="grid gap-0.5">
                          <span className="flex items-center gap-2 font-semibold">
                            {d.title}
                            <ArrowRight className="size-3.5 text-faint transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180" />
                          </span>
                          <span className="text-sm text-muted-foreground">{d.description}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </section>
    </article>
  );
}
