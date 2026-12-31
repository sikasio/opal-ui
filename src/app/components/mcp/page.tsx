import Link from "next/link";
import { RiseText } from "@/registry/opal/rise-text";
import { McpSetup } from "@/components/site/mcp-setup";
import { checkCode } from "@/lib/ai/check";
import { MCP_URL } from "@/lib/site";
import { CodeBlock } from "../code-block";

export const metadata = {
  title: "MCP and AI",
  description: "Connect the Opal UI MCP server to Claude, Cursor, VS Code, Codex or ChatGPT so your AI builds with Opal's real components, props and design rules.",
  alternates: { canonical: "/components/mcp" },
};

const tools = [
  ["list_components", "Every component with a one line description and its install command."],
  ["get_component", "When to use a component, its exact props, an example, what it does right to left, and do and don't. Add include_source for the code, or include_schema for the props as JSON."],
  ["check_code", "Reads the code your AI wrote and points out props that do not exist, missing props, wrong values, wrong imports and classes that break right to left, each with a fix."],
  ["get_guidelines", "Opal's rules for setup, colours, surfaces, motion, right to left and layout."],
  ["get_template", "How the sales CRM and operations admin screens are put together."],
  ["search, fetch", "Find anything in Opal by keyword. ChatGPT uses these two."],
];

const sample = checkCode('import { KpiTile } from "@/components/ui/kpi-tile";\nconst a = <KpiTile label="New leads" value="48" trend={0.2} tone="purple" />;');
const checkAnswer = sample.problems.map((p) => p.message.replaceAll("`", "")).join("\n");

const prompts = [
  "Build a deals dashboard with Opal: KPI tiles, a pipeline board and a deals table.",
  "Add an Opal detail drawer that opens when I click a row in this table.",
  "Check this file with Opal and fix what it finds.",
  "Make this page right to left in Arabic, using Opal's rules.",
];

export default function McpPage() {
  return (
    <article className="grid max-w-4xl gap-10 pt-6">
      <header className="grid gap-4">
        <p className="text-sm font-semibold text-primary">Get started</p>
        <RiseText text="MCP and AI" className="text-5xl font-semibold leading-none tracking-[-0.015em]" />
        <p className="max-w-[680px] text-lg text-muted-foreground text-pretty">
          Opal has its own MCP server. Connect it once and your AI assistant reads Opal&apos;s components, props and
          design rules before it writes code, so what it builds looks like Opal and uses props that exist.
        </p>
      </header>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Connect your AI</h2>
        <McpSetup />
        <p className="text-sm text-muted-foreground">
          The server is free and needs no account or key. Its address is <code className="font-mono" dir="ltr">{MCP_URL}</code>.
        </p>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">What your AI gets</h2>
        <ul className="pane grid divide-y divide-[var(--op-line)] p-2">
          {tools.map(([name, what]) => (
            <li key={name} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <code className="font-mono text-sm font-semibold text-ink">{name}</code>
              <span className="text-sm text-muted-foreground">{what}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          It also tells the AI how to work: read the setup rules first, install the theme, check each component before
          using it, and use Opal&apos;s colour tokens instead of raw colours.
        </p>
      </section>

      <section id="check-code" className="grid scroll-mt-24 gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Wrong props get caught</h2>
        <p className="max-w-[680px] text-muted-foreground text-pretty">
          When your AI finishes a file, it sends it to <code className="font-mono text-sm text-ink">check_code</code>. The
          rules come from the components themselves, so they always match the code you install.
        </p>
        <CodeBlock title="what your AI wrote" code={'<KpiTile label="New leads" value="48" trend={0.2} tone="purple" />'} />
        <CodeBlock title="what check_code answers" code={checkAnswer} />
        <p className="text-sm text-muted-foreground">
          Your code is only read, never run or stored. It checks props and imports; keep TypeScript on for everything else.
        </p>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">Try asking</h2>
        <ul className="grid gap-2">
          {prompts.map((p) => (
            <li key={p} className="well rounded-[18px] px-4 py-3 text-sm text-ink">{p}</li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">For any AI</h2>
        <p className="text-muted-foreground text-pretty">
          Assistants without MCP can read the whole kit as plain text. Paste this link into the chat, or point your
          tool at it.
        </p>
        <CodeBlock title="llms.txt" code={"https://opalui.sikasio.com/llms.txt\nhttps://opalui.sikasio.com/llms-full.txt"} />
        <p className="text-sm text-muted-foreground">
          New to Opal? Start with the <Link href="/components/installation" className="font-semibold text-ink underline underline-offset-4">installation</Link>.
        </p>
      </section>
    </article>
  );
}
