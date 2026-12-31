import Link from "next/link";
import { docPath, docs } from "@/lib/docs/components";
import { rtlNote } from "@/lib/ai/content";
import { RiseText } from "@/registry/opal/rise-text";
import { CodeBlock } from "../code-block";
import { RtlDemo } from "./demo";
import { BrokenLetters } from "./letters";

export const metadata = {
  title: "Right to left",
  description: "What should flip in an Arabic dashboard and what should not: charts, progress bars, flows, arrows and numbers in Opal UI, with a live English and Arabic example.",
  alternates: { canonical: "/components/right-to-left" },
};

const flips = [
  ["Layout, text and navigation", "The page starts on the right, so everything around the content moves with it."],
  ["Ranked and progress bars", "A bar is read next to its label, so it fills from where the label starts."],
  ["Steps and flows", "The first step sits where the sentence starts."],
  ["Arrows for next, back and open", "They point where you are going, and that changed sides."],
];

const stays = [
  ["Time on a chart", "The same peak sits in the same place in both languages, so two people can talk about one chart."],
  ["Dials and gauges", "They work like a clock or a speedometer, which nobody mirrors."],
  ["Numbers, prices, phone numbers and code", "Digits run left to right inside Arabic text too."],
  ["Checks, logos and play buttons", "They are pictures, not directions."],
];

const classes = [
  ["ml-4, mr-4", "ms-4, me-4"],
  ["pl-4, pr-4", "ps-4, pe-4"],
  ["left-0, right-0", "start-0, end-0"],
  ["text-left, text-right", "text-start, text-end"],
  ["border-l, rounded-r-xl", "border-s, rounded-e-xl"],
];

const text = [
  ["Never space Arabic letters", "They join. Letter spacing pulls the word apart, so Opal turns it off when lang is ar, fa or ur."],
  ["Animate words, not letters", "A single Arabic letter changes shape when it stands alone. Rise text already knows this."],
  ["Give lines room", "Arabic has marks above and below. Tight lines and hidden overflow cut them."],
  ["Let people type either way", "Use dir=\"auto\" on names, messages and search, where you do not know the language."],
  ["Mark labels inside charts", "A chart stays left to right, but its Arabic labels do not. Put dir=\"auto\" on each one, or a date like 15 ديسمبر shows in the wrong order."],
  ["Format with the locale", "Use Intl with ar-EG or your own locale, and one kind of digits in the whole product."],
  ["Translate what is only heard", "Screen readers say the labels nobody sees. Every one in Opal is a prop."],
];

const checks = [
  "Open the page in both directions and look for anything stuck to the wrong side.",
  "Tab through it. Left and right arrow keys should follow what is on screen.",
  "Open every drawer, menu and message. They should come from the side they sit on.",
  "Look at the Arabic letters up close: joined, in your Arabic font, with every dot and tail there.",
  "Read a price, a phone number and a date inside an Arabic sentence.",
  "Look at it on a phone.",
];

const kinds = { flips: "Flips", stays: "Stays", same: "Same in both" } as const;

function Rules({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <section className="grid content-start gap-4">
      <h2 className="text-2xl font-semibold tracking-[-0.005em]">{title}</h2>
      <ul className="pane grid divide-y divide-[var(--op-line)] p-2">
        {rows.map(([what, why]) => (
          <li key={what} className="grid gap-1 px-4 py-3">
            <b className="text-sm font-semibold text-ink">{what}</b>
            <span className="text-sm text-muted-foreground text-pretty">{why}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function RightToLeftPage() {
  return (
    <article className="grid max-w-4xl gap-10 pt-6">
      <header className="grid gap-4">
        <p className="text-sm font-semibold text-primary">Get started</p>
        <RiseText text="Right to left" className="text-5xl font-semibold leading-none tracking-[-0.015em]" />
        <p className="max-w-[680px] text-lg text-muted-foreground text-pretty">
          Opal is built for both directions. Flipping the layout is the easy part; the harder question is what should
          not flip. Every component page has an English and Arabic switch, and this is the guide behind them.
        </p>
      </header>

      <RtlDemo />

      <div className="grid gap-10 md:grid-cols-2 md:gap-4">
        <Rules title="What flips" rows={flips} />
        <Rules title="What stays" rows={stays} />
      </div>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Set it up</h2>
        <p className="max-w-[680px] text-muted-foreground text-pretty">
          Set the direction once on the page. Charts, dials and numbers already know to stay. The flow diagram is the one
          to tell yourself.
        </p>
        <CodeBlock title="app/layout.tsx" code={'<html lang="ar" dir="rtl">'} />
        <p className="max-w-[680px] text-muted-foreground text-pretty">
          Then write classes that follow the reading direction instead of naming a side.
        </p>
        <ul className="pane grid divide-y divide-[var(--op-line)] p-2">
          {classes.map(([from, to]) => (
            <li key={from} className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-2 sm:gap-4">
              <span className="text-muted-foreground">Not <code className="font-mono" dir="ltr">{from}</code></span>
              <span className="text-ink">Use <code className="font-mono font-semibold" dir="ltr">{to}</code></span>
            </li>
          ))}
        </ul>
        <CodeBlock title="a flow on an Arabic page" code={'<FlowDiagram dir="rtl" nodes={nodes} edges={edges} />'} />
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">If your team mirrors time</h2>
        <p className="max-w-[680px] text-muted-foreground text-pretty">
          Some Arabic products run time from right to left, and that is a fair choice. Do it on every time chart in the
          product, because two directions in one place is how people misread a trend.
        </p>
        <CodeBlock title="mirrored charts" code={'<BarChart dir="rtl" points={days} />\n<AreaChart dir="rtl" labels={months} series={series} />'} />
      </section>

      <BrokenLetters />

      <Rules title="Text, numbers and type" rows={text} />

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Every component</h2>
        <ul className="pane grid divide-y divide-[var(--op-line)] p-2">
          {docs.map((d) => {
            const note = rtlNote(d.slug);
            if (!note) return null;
            return (
              <li key={d.slug} className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[11rem_6.5rem_1fr] sm:items-baseline sm:gap-4">
                <Link href={`${docPath(d)}#right-to-left`} className="font-semibold text-ink underline-offset-4 hover:underline">{d.title}</Link>
                <span className={note.kind === "flips" ? "font-semibold text-primary" : "font-semibold text-info"}>{kinds[note.kind]}</span>
                <span className="text-muted-foreground text-pretty">{note.what.replaceAll("`", "")}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Check before you ship</h2>
        <ol className="grid gap-2">
          {checks.map((c, i) => (
            <li key={c} className="well flex gap-3 rounded-[18px] px-4 py-3 text-sm text-ink">
              <span className="font-semibold tabular-nums text-muted-foreground">{i + 1}</span>
              {c}
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Let your AI do it</h2>
        <p className="max-w-[680px] text-muted-foreground text-pretty">
          The <Link href="/components/mcp" className="font-semibold text-ink underline underline-offset-4">MCP server</Link>{" "}
          and the Opal skill know all of this. They tell your AI what each component does right to left, and check_code
          points out classes that would stay on the wrong side.
        </p>
        <CodeBlock title="ask your AI" code={"Make this page work right to left in Arabic with Opal, and keep it working left to right."} />
      </section>
    </article>
  );
}
