// Turns the guides in ai/ and the registry into the module the MCP and site read.
// Run with: npm run ai (also runs before every build).
import fs from "node:fs";
import path from "node:path";
import { readRules } from "./read-props.mts";

const ROOT = process.cwd();
const TOPICS = ["setup", "colors", "surfaces", "motion", "rtl", "layout"] as const;
const TEMPLATES = ["sales", "operations"] as const;

interface GuideMeta {
  name: string;
  exports: Record<string, string[]>;
  related: string[];
}

export function parseGuide(text: string): { meta: GuideMeta; body: string } {
  const m = text.match(/^---json\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error("Guide must start with a ---json frontmatter block");
  return { meta: JSON.parse(m[1]) as GuideMeta, body: m[2].trim() };
}

export function splitGuidelines(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  const parts = text.split(/^## /m).slice(1);
  for (const p of parts) {
    const [head, ...rest] = p.split("\n");
    out[head.trim()] = `## ${head.trim()}\n${rest.join("\n").trim()}`;
  }
  return out;
}

function read(rel: string) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

export function collect() {
  const guides: Record<string, { meta: GuideMeta; body: string }> = {};
  const dir = path.join(ROOT, "ai/components");
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const g = parseGuide(fs.readFileSync(path.join(dir, f), "utf8"));
    guides[g.meta.name] = g;
  }
  const sections = splitGuidelines(read("ai/guidelines.md"));
  const guidelines = Object.fromEntries(TOPICS.map((t) => [t, sections[t] ?? ""]));
  const templates = Object.fromEntries(
    TEMPLATES.map((t) => {
      const p = `ai/templates/${t}.md`;
      return [t, fs.existsSync(path.join(ROOT, p)) ? read(p).trim() : ""];
    }),
  );
  const registry = JSON.parse(read("registry.json")) as { items: { name: string; files: { path: string }[]; dependencies?: string[]; registryDependencies?: string[] }[] };
  const registryFiles: Record<string, { path: string; content: string }[]> = {};
  const registryDeps: Record<string, { dependencies: string[]; registryDependencies: string[] }> = {};
  for (const item of registry.items.filter((i) => i.name !== "opal-font")) {
    const built = JSON.parse(read(`public/r/${item.name}.json`)) as { files: { path: string; content: string }[] };
    registryFiles[item.name] = built.files.map((f) => ({ path: f.path, content: f.content }));
    registryDeps[item.name] = { dependencies: item.dependencies ?? [], registryDependencies: item.registryDependencies ?? [] };
  }
  const rules = readRules(
    Object.fromEntries(
      registry.items.filter((i) => !["opal-theme", "opal-font"].includes(i.name)).map((i) => [i.name, (i.files.find((f) => f.path.endsWith(`/${i.name}.tsx`)) ?? i.files[0]).path]),
    ),
  );
  return { guides, guidelines, templates, registryFiles, registryDeps, rules };
}

const SITE = "https://opalui.sikasio.com";

/** llms.txt, llms-full.txt and the Opal skill, all from the same guides. */
function writeTextFiles(data: ReturnType<typeof collect>) {
  const docsSrc = fs.readFileSync(path.join(ROOT, "src/lib/docs/components.ts"), "utf8");
  const titles = Object.fromEntries([...docsSrc.matchAll(/slug: "([^"]+)", title: "([^"]+)", group: "([^"]+)", description: "([^"]+)"/g)].map((m) => [m[1], { title: m[2], group: m[3], description: m[4] }]));
  const names = Object.keys(data.guides);
  const intro = [
    "# Opal UI",
    "",
    "> Opal UI by Sikasio is a free, open source kit of React components for CRM and admin dashboards: KPI tiles, charts, tables, a pipeline board, toasts, drawers and flow diagrams. Installed with the shadcn CLI. React 19, Tailwind CSS 4, Motion. Right to left ready.",
    "",
    `MCP server: ${SITE}/mcp (tools: list_components, get_component, get_guidelines, get_template, check_code, search, fetch).`,
    "",
  ];
  const list = names.map((n) => `- [${titles[n]?.title ?? n}](${SITE}/components/${titles[n]?.group.toLowerCase().replace(/\s+/g, "-")}/${n}): ${titles[n]?.description ?? ""} Install: \`npx shadcn@latest add ${SITE}/r/${n}.json\``);
  const llms = [
    ...intro,
    "## Docs",
    "",
    `- [Introduction](${SITE}/components)`,
    `- [Installation](${SITE}/components/installation)`,
    `- [Right to left](${SITE}/components/right-to-left): what flips in Arabic and what does not`,
    `- [Opal UI Sans](${SITE}/components/font): the font for English and Arabic, compared with Urbanist and Tajawal`,
    `- [MCP and AI](${SITE}/components/mcp)`,
    `- [Full text for AI](${SITE}/llms-full.txt)`,
    "",
    "## Components",
    "",
    ...list,
    "",
    "## Templates",
    "",
    `- [Sales CRM](${SITE}/templates/sales)`,
    `- [Operations admin](${SITE}/dashboard)`,
    "",
  ].join("\n");
  const guidelines = fs.readFileSync(path.join(ROOT, "ai/guidelines.md"), "utf8").trim();
  const full = [
    ...intro,
    guidelines,
    "",
    ...names.map((n) => `# ${titles[n]?.title ?? n} (\`${n}\`)\n\n${titles[n]?.description ?? ""}\n\nInstall: \`npx shadcn@latest add ${SITE}/r/${n}.json\`\n\n${data.guides[n].body}\n`),
    ...Object.values(data.templates).filter(Boolean),
    "",
  ].join("\n");
  fs.writeFileSync(path.join(ROOT, "public/llms.txt"), llms);
  fs.writeFileSync(path.join(ROOT, "public/llms-full.txt"), full);

  const skill = path.join(ROOT, "skills/opal-ui");
  fs.rmSync(path.join(skill, "references"), { recursive: true, force: true });
  fs.mkdirSync(path.join(skill, "references/components"), { recursive: true });
  fs.writeFileSync(path.join(skill, "references/guidelines.md"), guidelines + "\n");
  for (const n of names) fs.writeFileSync(path.join(skill, `references/components/${n}.md`), `# ${titles[n]?.title ?? n}\n\nInstall: \`npx shadcn@latest add ${SITE}/r/${n}.json\`\n\n${data.guides[n].body}\n`);
  for (const [t, body] of Object.entries(data.templates)) if (body) fs.writeFileSync(path.join(skill, `references/template-${t}.md`), body + "\n");
  fs.writeFileSync(
    path.join(skill, "SKILL.md"),
    [
      "---",
      "name: opal-ui",
      "description: Build React dashboard and CRM screens with Opal UI components (KPI tiles, charts, tables, pipeline board, toasts, drawers, flow diagrams). Use when the user mentions Opal or Opal UI, or asks for a dashboard, or for an Arabic or right to left (RTL) screen, in a project that has components/ui from opalui.sikasio.com or styles/opal.css.",
      "---",
      "",
      "# Opal UI",
      "",
      "Opal UI is a kit of React components installed with the shadcn CLI. The code lands in `components/ui/<name>.tsx` and the user owns it.",
      "",
      "## How to work",
      "",
      "1. Read `references/guidelines.md` (setup section first). Install the theme before any component: `npx shadcn@latest add " + SITE + "/r/opal-theme.json`, then import `styles/opal.css` after Tailwind.",
      "2. Pick components from the list below. Before using one, read `references/components/<name>.md` and use only the props it lists.",
      "3. Use Opal's colour tokens and surfaces (`pane`, `well`, `tile-*`), never raw colours.",
      "4. Before writing any animation, read the motion section of `references/guidelines.md` and use one of its named moves with the exact values. Prefer the ready made component next to each move.",
      "5. Build every screen for both directions. Use logical classes (`ms-`, `pe-`, `start-`), read the \"Right to left\" section of each component, and read the rtl section of `references/guidelines.md` before any Arabic, Hebrew, Persian or Urdu screen. Layout, bars and flows flip; time charts, dials and numbers do not.",
      "6. For a full screen, follow `references/template-sales.md` or `references/template-operations.md`.",
      "",
      "If the Opal MCP server is connected (" + SITE + "/mcp), its tools give the same content. After writing a file that uses Opal, pass it to `check_code` and fix what it reports.",
      "",
      "## Components",
      "",
      ...names.map((n) => `- \`${n}\`: ${titles[n]?.description ?? ""}`),
      "",
    ].join("\n"),
  );
}

function main() {
  const data = collect();
  // A component without a guide would be invisible to every AI. Stop the build instead.
  const missing = Object.keys(data.registryFiles).filter((n) => n !== "opal-theme" && !data.guides[n]);
  if (missing.length) {
    console.error(`ai: no guide for ${missing.join(", ")}. Add ai/components/<name>.md (see ai/components/kpi-tile.md).`);
    process.exit(1);
  }
  const lines = [
    "// Generated by scripts/build-ai.mts from ai/ and the registry. Do not edit; run `npm run ai`.",
    'import type { ComponentRules, GuideMeta, GuidelineTopic, TemplateName } from "./types";',
    "",
    `export const guides: Record<string, { meta: GuideMeta; body: string }> = ${JSON.stringify(data.guides)};`,
    `export const guidelines: Record<GuidelineTopic, string> = ${JSON.stringify(data.guidelines)};`,
    `export const templates: Record<TemplateName, string> = ${JSON.stringify(data.templates)};`,
    `export const registryFiles: Record<string, { path: string; content: string }[]> = ${JSON.stringify(data.registryFiles)};`,
    `export const registryDeps: Record<string, { dependencies: string[]; registryDependencies: string[] }> = ${JSON.stringify(data.registryDeps)};`,
    `export const rules: Record<string, ComponentRules> = ${JSON.stringify(data.rules)};`,
    "",
  ];
  fs.writeFileSync(path.join(ROOT, "src/lib/ai/generated.ts"), lines.join("\n"));
  writeTextFiles(data);
  console.log(`ai: ${Object.keys(data.guides).length} guides, ${Object.keys(data.registryFiles).length} registry items`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
