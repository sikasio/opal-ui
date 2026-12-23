// Lookups over the Opal AI content. Pure functions: the MCP server, the site and tests share them.
import { docPath, docs, type DocEntry } from "@/lib/docs/components";
import { SITE_URL } from "@/lib/site";
import { guidelines, guides, registryDeps, registryFiles, templates } from "./generated";
import { GUIDELINE_TOPICS, TEMPLATE_NAMES, type GuidelineTopic, type TemplateName } from "./types";

export type { GuidelineTopic, TemplateName };
export { GUIDELINE_TOPICS, TEMPLATE_NAMES };

export interface ComponentSummary {
  name: string;
  title: string;
  description: string;
  group: DocEntry["group"];
  install: string;
  url: string;
}

export interface ComponentDoc extends ComponentSummary {
  guide: string;
  dependencies: string[];
  registryDependencies: string[];
  related: string[];
  source?: { path: string; content: string }[];
}

export interface SearchHit {
  id: string;
  kind: "component" | "guideline" | "template";
  title: string;
  snippet: string;
  url: string;
}

const TEMPLATE_TITLES: Record<TemplateName, string> = { sales: "Sales CRM template", operations: "Operations admin template" };
const TEMPLATE_URLS: Record<TemplateName, string> = { sales: `${SITE_URL}/templates/sales`, operations: `${SITE_URL}/templates` };

export function installCommand(name: string): string {
  return `npx shadcn@latest add ${SITE_URL}/r/${name}.json`;
}

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Every spelling an AI might use for a component, squashed: slug, title and exported names. */
const aliases: [string, string][] = docs.flatMap((d) => [
  [squash(d.slug), d.slug],
  [squash(d.title), d.slug],
  ...Object.keys(guides[d.slug]?.meta.exports ?? {}).map((e) => [squash(e), d.slug] as [string, string]),
]);

export function resolveName(input: string): string | null {
  const key = squash(input);
  if (!key) return null;
  return aliases.find(([a]) => a === key)?.[1] ?? null;
}

/** Edit distance, for suggesting names when a lookup misses. */
export function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}

export function closestNames(input: string, n = 3): string[] {
  const key = squash(input);
  const score = (slug: string) => {
    const s = squash(slug);
    return s.startsWith(key) || s.includes(key) ? -1 : distance(key, s);
  };
  return [...docs.map((d) => d.slug)].sort((a, b) => score(a) - score(b)).slice(0, n);
}

function summary(d: DocEntry): ComponentSummary {
  return { name: d.slug, title: d.title, description: d.description, group: d.group, install: installCommand(d.slug), url: `${SITE_URL}${docPath(d)}` };
}

export function listComponents(group?: DocEntry["group"]): ComponentSummary[] {
  return docs.filter((d) => !group || d.group === group).map(summary);
}

export function getComponent(input: string, opts: { includeSource?: boolean } = {}): ComponentDoc | null {
  const name = resolveName(input);
  const d = name ? docs.find((x) => x.slug === name) : undefined;
  if (!d) return null;
  const g = guides[d.slug];
  const deps = registryDeps[d.slug] ?? { dependencies: [], registryDependencies: [] };
  return {
    ...summary(d),
    guide: g?.body ?? d.description,
    dependencies: deps.dependencies,
    registryDependencies: deps.registryDependencies,
    related: g?.meta.related ?? [],
    ...(opts.includeSource ? { source: registryFiles[d.slug] ?? [] } : {}),
  };
}

/** The do and don't lines of a component's guide, without their first word. */
export function dosAndDonts(slug: string): { dos: string[]; donts: string[] } {
  const lines = (guides[slug]?.body.split("## Do and don't")[1] ?? "").split("\n").filter((l) => l.startsWith("- "));
  const pick = (word: string) =>
    lines.filter((l) => l.startsWith(`- ${word} `)).map((l) => {
      const rest = l.slice(word.length + 3);
      return rest[0].toUpperCase() + rest.slice(1);
    });
  return { dos: pick("Do"), donts: pick("Don't") };
}

export interface RtlNote {
  kind: "flips" | "stays" | "same";
  what: string;
  todo: string;
}

/** What a component does on a right to left page, from its guide. */
export function rtlNote(slug: string): RtlNote | null {
  const m = /## Right to left\n\n\*\*(Flips|Stays|Same in both)\.\*\* (.+)\n\n(.+)\n/.exec(guides[slug]?.body ?? "");
  return m ? { kind: m[1] === "Flips" ? "flips" : m[1] === "Stays" ? "stays" : "same", what: m[2], todo: m[3] } : null;
}

export function getGuidelines(topic?: GuidelineTopic): string {
  if (topic) return guidelines[topic];
  return GUIDELINE_TOPICS.map((t) => guidelines[t]).join("\n\n");
}

export function getTemplate(name: TemplateName): string | null {
  return templates[name] || null;
}

interface Doc {
  id: string;
  kind: SearchHit["kind"];
  title: string;
  /** Short words that count most: names and titles. */
  head: string;
  text: string;
  url: string;
}

function corpus(): Doc[] {
  return [
    ...docs.map((d) => ({
      id: `component:${d.slug}`,
      kind: "component" as const,
      title: d.title,
      head: `${d.slug} ${d.title} ${Object.keys(guides[d.slug]?.meta.exports ?? {}).join(" ")}`.toLowerCase(),
      text: `${d.description}\n\n${guides[d.slug]?.body ?? ""}`,
      url: `${SITE_URL}${docPath(d)}`,
    })),
    ...GUIDELINE_TOPICS.map((t) => ({ id: `guideline:${t}`, kind: "guideline" as const, title: `Opal guidelines: ${t}`, head: t, text: guidelines[t], url: `${SITE_URL}/ai` })),
    ...TEMPLATE_NAMES.filter((t) => templates[t]).map((t) => ({ id: `template:${t}`, kind: "template" as const, title: TEMPLATE_TITLES[t], head: `${t} ${TEMPLATE_TITLES[t]}`.toLowerCase(), text: templates[t], url: TEMPLATE_URLS[t] })),
  ];
}

export function search(query: string, limit = 8): SearchHit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return corpus()
    .map((d) => {
      const body = d.text.toLowerCase();
      const score = words.reduce((s, w) => s + (d.head.includes(w) ? 10 : 0) + (body.includes(w) ? 1 : 0), 0);
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ d }) => ({ id: d.id, kind: d.kind, title: d.title, snippet: d.text.replace(/\s+/g, " ").slice(0, 160), url: d.url }));
}

export function fetchById(id: string): { id: string; kind: SearchHit["kind"]; title: string; text: string; url: string } | null {
  const [kind, name] = id.split(":");
  if (kind === "component") {
    const c = name ? getComponent(name) : null;
    return c ? { id, kind, title: c.title, text: `${c.description}\n\nInstall: \`${c.install}\`\n\n${c.guide}`, url: c.url } : null;
  }
  if (kind === "guideline" && (GUIDELINE_TOPICS as string[]).includes(name)) {
    return { id, kind, title: `Opal guidelines: ${name}`, text: guidelines[name as GuidelineTopic], url: `${SITE_URL}/ai` };
  }
  if (kind === "template" && (TEMPLATE_NAMES as string[]).includes(name) && templates[name as TemplateName]) {
    const t = name as TemplateName;
    return { id, kind, title: TEMPLATE_TITLES[t], text: templates[t], url: TEMPLATE_URLS[t] };
  }
  return null;
}
