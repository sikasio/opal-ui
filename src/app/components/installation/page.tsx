import { RiseText } from "@/registry/opal/rise-text";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { REGISTRY_URL } from "@/lib/docs/components";
import { CodeBlock } from "../code-block";

export const metadata = {
  title: "Installation",
  description: "Install Opal UI in a React project with the shadcn CLI: add the theme, import it after Tailwind, pick a palette, then add any component.",
  alternates: { canonical: "/components/installation" },
};

export default function Installation() {
  return (
    <article className="grid max-w-3xl gap-10 pt-6">
      <header className="grid gap-4">
        <p className="text-sm font-semibold text-primary">Get started</p>
        <RiseText text="Installation" className="text-5xl font-semibold leading-none tracking-[-0.015em]" />
        <p className="max-w-[680px] text-lg text-muted-foreground text-pretty">
          Opal installs with the shadcn CLI, so every component is copied into your project as code you own. Add the
          theme once, then add components one by one.
        </p>
      </header>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Install</h2>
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
            <p className="font-medium">3. Add the Opal font, if you like it</p>
            <CodeBlock title="terminal" code={`npx shadcn@latest add ${REGISTRY_URL}/opal-font.json`} />
            <CodeBlock title="app/globals.css" code={`@import "tailwindcss";\n@import "../styles/opal-font.css";\n@import "../styles/opal.css";`} />
            <p className="text-sm text-muted-foreground">
              Opal UI Sans covers English and Arabic, and its files stay in your project, so it works offline. Add{" "}
              <code className="font-mono">tabular-nums</code> to numbers in tables and lists to line them up. For design
              apps, download it:{" "}
              {["Regular", "Medium", "SemiBold", "Bold"].map((w, i) => (
                <span key={w}>
                  {i > 0 && ", "}
                  <a href={`/fonts/OpalUISans-${w}.ttf`} download className="font-medium text-primary hover:underline">{w}</a>
                </span>
              ))}
              . It is based on Urbanist and Tajawal, under the{" "}
              <a href="/fonts/OFL.txt" className="font-medium text-primary hover:underline">Open Font License</a>.
            </p>
          </li>
          <li className="grid gap-2">
            <p className="font-medium">4. Add any component</p>
            <CodeBlock title="terminal" code={`npx shadcn@latest add ${REGISTRY_URL}/kpi-tile.json`} />
          </li>
        </ol>
      </section>

      <section className="grid gap-3">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Next</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link href="/components/mcp" className="pane group grid gap-1.5 p-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5">
            <span className="flex items-center justify-between font-semibold">
              Use Opal with your AI
              <ArrowRight className="size-4 text-faint transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180" />
            </span>
            <span className="text-sm text-muted-foreground">Connect the Opal MCP so Claude, Cursor or ChatGPT build with the right props.</span>
          </Link>
          <Link href="/components#all" className="pane group grid gap-1.5 p-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5">
            <span className="flex items-center justify-between font-semibold">
              Browse the components
              <ArrowRight className="size-4 text-faint transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180" />
            </span>
            <span className="text-sm text-muted-foreground">Live previews, props and the install line for each one.</span>
          </Link>
        </div>
      </section>
    </article>
  );
}
