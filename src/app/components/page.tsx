import Link from "next/link";
import { ArrowRight, DownloadSimple, Sparkle, Translate, Palette, Code, Layout } from "@phosphor-icons/react/dist/ssr";
import { RiseText } from "@/registry/opal/rise-text";
import { docs } from "@/lib/docs/components";
import { badgeFor, lastChange } from "@/lib/docs/badges";
import { ComponentCard } from "@/components/site/component-card";

export const metadata = {
  title: "Introduction",
  description: "Opal UI is a free, open source kit of React components for CRM and admin dashboards, by Sikasio. KPI tiles, charts, tables, pipeline board, toasts, drawers and flow diagrams, installed with the shadcn CLI.",
  alternates: { canonical: "/components" },
};


const facts = [
  { icon: Code, tone: "tile-sky", title: "Code you own", body: "Components are copied into your project with the shadcn CLI. Change anything." },
  { icon: Translate, tone: "tile-mint", title: "Right to left", body: "Arabic and other RTL languages work out of the box, charts and motion included." },
  { icon: Palette, tone: "tile-lemon", title: "Six palettes", body: "Light and dark, picked with one attribute on the html element." },
  { icon: Sparkle, tone: "tile-coral", title: "Ready for AI", body: "An MCP server teaches your assistant the real props and design rules." },
];

export default function Introduction() {
  const fresh = docs
    .map((d) => ({ d, badge: badgeFor(d), changed: lastChange(d) }))
    .filter((x) => x.badge)
    .sort((a, b) => b.changed.localeCompare(a.changed))
    .slice(0, 4);
  return (
    <article className="grid max-w-3xl gap-12 pt-6">
      <header className="grid gap-4">
        <p className="text-sm font-semibold text-primary">Get started</p>
        <RiseText text="Introduction" className="text-5xl font-semibold leading-none tracking-[-0.015em]" />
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
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">How it works</h2>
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

      <section className="grid gap-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-[-0.005em]">New and updated</h2>
          <Link href="/components/browse" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
            Browse all {docs.length}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {fresh.map(({ d, badge }, i) => (
            <li key={d.slug}>
              <ComponentCard d={d} badge={badge} priority={i < 2} />
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-2">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Used in</h2>
        <p className="max-w-[680px] text-muted-foreground text-pretty">
          Opal UI is a built-in kit in{" "}
          <a href="https://opal.makeitpretty.app" target="_blank" rel="noopener" className="font-semibold text-ink underline decoration-primary/40 underline-offset-4 transition-colors duration-300 hover:decoration-primary">
            Make It Pretty
          </a>
          , a design app for Windows and Mac.
        </p>
      </section>
    </article>
  );
}
