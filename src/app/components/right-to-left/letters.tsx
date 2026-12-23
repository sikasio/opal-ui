import type { ReactNode } from "react";
import { CodeBlock } from "../code-block";

/** Isolated letters, the way a per letter animation leaves them. */
const Split = ({ text }: { text: string }) => [...text].map((c, i) => <span key={i} className="inline-block">{c}</span>);

const problems: { title: string; why: string; wrong: ReactNode; right: ReactNode; file: string; code: string }[] = [
  {
    title: "The letters come apart",
    why: "Arabic letters change shape to join the next one. Putting each letter in its own element, or adding letter spacing, breaks the word. Move whole words, and keep spacing at zero.",
    wrong: <Split text="مرحبا" />,
    right: "مرحبا",
    file: "your styles",
    code: ":lang(ar), :lang(fa), :lang(ur) { letter-spacing: 0; }",
  },
  {
    title: "The wrong font shows",
    why: "The browser takes the first font in the list that has the letter. In Next.js, next/font adds a hidden fallback after your Latin font. It is usually Arial, and Arial has Arabic, so your Arabic font is never reached. Turn that fallback off on the Latin font.",
    wrong: <span style={{ fontFamily: "Arial, sans-serif" }}>طلبات اليوم</span>,
    right: <span style={{ fontFamily: "var(--font-tajawal)" }}>طلبات اليوم</span>,
    file: "app/layout.tsx",
    code: `const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  adjustFontFallback: false, // without this, Arabic shows in Arial
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

// on <html>: className={\`\${urbanist.variable} \${tajawal.variable}\`}`,
  },
  {
    title: "Dots and tails are cut",
    why: "Letters like ي and ح reach far below the line. A tight line with hidden overflow, common in text animations, cuts them, and the word can read as another one. Add padding inside the mask and take it back with a negative margin.",
    wrong: <span className="inline-block h-[.92em] overflow-hidden leading-none">صباح الخير</span>,
    right: "صباح الخير",
    file: "a text mask",
    code: '<span className="-m-[.5em] inline-block overflow-hidden p-[.5em]">صباح الخير</span>',
  },
];

function Sample({ label, bad, children }: { label: string; bad?: boolean; children: ReactNode }) {
  return (
    <div className="well grid justify-items-center gap-3 rounded-[18px] px-4 py-5">
      <span lang="ar" dir="rtl" aria-hidden={bad} className="text-3xl font-medium leading-normal text-ink">{children}</span>
      <span className={bad ? "text-sm font-semibold text-[var(--op-down)]" : "text-sm font-semibold text-[var(--op-up)]"}>{label}</span>
    </div>
  );
}

/** What breaks Arabic text, shown broken and fixed. */
export function BrokenLetters() {
  return (
    <section id="arabic-text" className="grid scroll-mt-24 gap-4">
      <h2 className="text-2xl font-semibold tracking-[-0.02em]">When Arabic text looks wrong</h2>
      <p className="max-w-[680px] text-muted-foreground text-pretty">
        Three things break Arabic without any error, and they are easy to miss if you do not read it. The last two
        happened to us, so Opal now handles all three in its own components. In your own code, look for these.
      </p>
      {problems.map((p) => (
        <div key={p.title} className="pane grid gap-4 p-5">
          <h3 className="font-semibold">{p.title}</h3>
          <p className="max-w-[680px] text-sm leading-relaxed text-muted-foreground text-pretty">{p.why}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Sample label="Wrong" bad>{p.wrong}</Sample>
            <Sample label="Right">{p.right}</Sample>
          </div>
          <CodeBlock title={p.file} code={p.code} />
        </div>
      ))}
      <p className="max-w-[680px] text-sm text-muted-foreground text-pretty">
        To see which font is really used, select the Arabic text in Chrome DevTools, open Computed and scroll to
        Rendered Fonts. If you added Opal before 23 December 2026, add the theme and Rise text again to get these fixes.
        That replaces both files, so keep a copy of anything you changed in them.
      </p>
    </section>
  );
}
