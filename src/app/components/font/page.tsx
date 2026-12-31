import { Tajawal, Urbanist } from "next/font/google";
import { REGISTRY_URL } from "@/lib/docs/components";
import { RiseText } from "@/registry/opal/rise-text";
import { CodeBlock } from "../code-block";
import { FontCompare } from "./compare";

// The two originals, loaded on this page only, for the comparison.
const urbanist = Urbanist({ variable: "--font-original-latin", subsets: ["latin"], weight: ["400", "500", "600", "700"], adjustFontFallback: false });
const tajawal = Tajawal({ variable: "--font-original-arabic", subsets: ["arabic"], weight: ["400", "500", "700"] });

export const metadata = {
  title: "Opal UI Sans, a font for English and Arabic",
  description: "Opal UI Sans is a free, open source font for dashboards in English and Arabic. Compare it live with Urbanist and Tajawal, try your own words, and add it with one command.",
  alternates: { canonical: "/components/font" },
};

const files = [["Regular", 400], ["Medium", 500], ["SemiBold", 600], ["Bold", 700]] as const;

export default function FontPage() {
  return (
    <article className={`${urbanist.variable} ${tajawal.variable} grid max-w-4xl gap-14 pt-6`}>
      <header className="grid gap-4">
        <p className="text-sm font-semibold text-primary">Get started</p>
        <RiseText text="Opal UI Sans" className="text-5xl font-semibold leading-none tracking-[-0.015em]" />
        <p className="max-w-[680px] text-lg text-muted-foreground text-pretty">
          One font for English and Arabic, made for dashboards. It is based on Urbanist and Tajawal, two lovely fonts
          that were not drawn to sit on the same line. Here is what changes when they become one family.
        </p>
      </header>

      <FontCompare />

      <section id="install" className="grid scroll-mt-24 gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Use it</h2>
        <p className="max-w-[680px] text-muted-foreground text-pretty">
          One command copies the font into your project, so it works offline. Import it before the Opal theme.
        </p>
        <CodeBlock title="terminal" code={`npx shadcn@latest add ${REGISTRY_URL}/opal-font.json`} />
        <CodeBlock title="app/globals.css" code={`@import "tailwindcss";\n@import "../styles/opal-font.css";\n@import "../styles/opal.css";`} />
        <p className="max-w-[680px] text-muted-foreground text-pretty">
          Numbers in tables and lists line up when you add <code className="font-mono text-sm">tabular-nums</code>. Leave
          it off big single numbers.
        </p>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Download it</h2>
        <p className="max-w-[680px] text-muted-foreground text-pretty">For Figma and other design apps. Install all four weights.</p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {files.map(([name, weight]) => (
            <li key={name}>
              <a href={`/fonts/OpalUISans-${name}.ttf`} download className="pane grid gap-3 p-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5">
                <span aria-hidden className="text-4xl leading-tight" style={{ fontWeight: weight }}>Aa ع</span>
                <span className="text-sm font-semibold">{name}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="max-w-[680px] text-sm text-muted-foreground text-pretty">
          Free under the <a href="/fonts/OFL.txt" className="font-semibold text-ink underline underline-offset-4">Open Font License</a>, also in paid
          products. Thanks to Corey Hu for <a href="https://github.com/coreyhu/Urbanist" className="font-semibold text-ink underline underline-offset-4">Urbanist</a> and
          to Boutros Fonts for <a href="https://fonts.google.com/specimen/Tajawal" className="font-semibold text-ink underline underline-offset-4">Tajawal</a>. There are no
          italics yet, and some Persian and Urdu letters are missing.
        </p>
      </section>
    </article>
  );
}
