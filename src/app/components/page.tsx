import { RiseText } from "@/registry/opal/rise-text";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { docs, REGISTRY_URL } from "@/lib/docs/components";
import { CodeBlock } from "./code-block";

export const metadata = {
  title: "React dashboard components",
  description: "Every Opal UI component with a live preview, its props and a one line install: KPI tiles, charts, tables, pipeline board, toasts, drawers and flow diagrams.",
  alternates: { canonical: "/components" },
};

export default function DocsHome() {
  return (
    <article className="grid max-w-3xl gap-10 pt-6">
      <header className="grid gap-4">
        <RiseText text="Components for CRM and admin apps" className="text-5xl font-semibold leading-none tracking-[-0.03em]" />
        <p className="max-w-[680px] text-lg text-muted-foreground text-pretty">
          Glassy, colourful building blocks for dashboards: KPI tiles, pill navigation, status labels and more.
          Copy one into your project with a single command and make it yours. Light and dark, right to left, and
          five palettes out of the box.
        </p>
      </header>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Install</h2>
        <ol className="grid gap-5">
          <li className="grid gap-2">
            <p className="font-medium">1. Set up shadcn in your React project (Next.js, Vite...)</p>
            <CodeBlock title="terminal" code="npx shadcn@latest init" />
          </li>
          <li className="grid gap-2">
            <p className="font-medium">2. Add the Opal theme and import it after Tailwind</p>
            <CodeBlock title="terminal" code={`npx shadcn@latest add ${REGISTRY_URL}/opal-theme.json`} />
            <CodeBlock title="app/globals.css" code={`@import "tailwindcss";\n@import "../styles/opal.css";`} />
            <p className="text-sm text-muted-foreground">
              Pick the look on the html element: <code className="font-mono">data-palette</code> (opal, mono, pastel,
              ocean, sage, teal) and <code className="font-mono">data-theme</code> (light or dark).
            </p>
            <CodeBlock title="app/layout.tsx" code={`<html lang="en" data-palette="opal" data-theme="light">`} />
          </li>
          <li className="grid gap-2">
            <p className="font-medium">3. Add any component</p>
            <CodeBlock title="terminal" code={`npx shadcn@latest add ${REGISTRY_URL}/kpi-tile.json`} />
          </li>
        </ol>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Components</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {docs.map((d) => (
            <li key={d.slug}>
              <Link href={`/components/${d.slug}`} className="pane group grid h-full gap-1.5 p-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5">
                <span className="flex items-center justify-between font-semibold">
                  {d.title}
                  <ArrowRight className="size-4 text-faint transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180" />
                </span>
                <span className="text-sm text-muted-foreground">{d.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
