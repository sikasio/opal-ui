// The Opal MCP server: seven read-only tools and two prompts over the shared AI content.
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { checkCode, MAX_CODE } from "./check";
import { closestNames, fetchById, getComponent, getGuidelines, getTemplate, GUIDELINE_TOPICS, listComponents, search } from "./content";
import { rules } from "./generated";

export const OPAL_INSTRUCTIONS =
  'Opal UI is a kit of React components installed with the shadcn CLI. Before installing anything, call get_guidelines with topic "setup" and install the theme first. Before using a component, call get_component and use only the props it lists. Use Opal\'s colour tokens, never raw colours. Before adding any animation, call get_guidelines with topic "motion" and use one of Opal\'s named moves with its exact values. Build every screen so it works right to left as well: use logical classes (ms-, pe-, start-), read the "Right to left" section get_component returns for each component, and call get_guidelines with topic "rtl" before any Arabic, Hebrew, Persian or Urdu screen. Layout, bars and flows flip; time charts, dials and numbers do not. After writing or changing a file that uses Opal, pass the whole file to check_code and fix every problem before showing the result.';

const GROUPS = ["Foundation", "Layout", "Data display", "Charts", "Navigation", "Inputs", "CRM", "Feedback", "Illustrations"] as const;
const readOnly = { readOnlyHint: true, openWorldHint: false } as const;
const md = (text: string) => ({ content: [{ type: "text" as const, text }] });

export function registerOpalTools(server: McpServer): void {
  server.registerTool(
    "list_components",
    {
      title: "List Opal components",
      description: "Every Opal UI component with a one line description and its install command. Optionally filter by group.",
      inputSchema: z.object({ group: z.enum(GROUPS).optional().describe("Only components in this group") }),
      annotations: readOnly,
    },
    async ({ group }) => md(listComponents(group).map((c) => `- **${c.name}** (${c.title}, ${c.group}): ${c.description}\n  Install: \`${c.install}\``).join("\n")),
  );

  server.registerTool(
    "get_component",
    {
      title: "Get an Opal component",
      description: "How to use one component: when to use it, its props, an example, what it does right to left, do and don't, install command and dependencies. Accepts names like kpi-tile, KpiTile or \"KPI tile\". Set include_source to get the code.",
      inputSchema: z.object({
        name: z.string().describe("Component name, export name or title"),
        include_source: z.boolean().optional().describe("Also return the component's source files"),
        include_schema: z.boolean().optional().describe("Also return every prop as JSON: type, required and allowed values"),
      }),
      annotations: readOnly,
    },
    async ({ name, include_source, include_schema }) => {
      const c = getComponent(name, { includeSource: include_source });
      if (!c) return { ...md(`Unknown component "${name}". Did you mean: ${closestNames(name).join(", ")}?`), isError: true };
      const parts = [
        `# ${c.title} (\`${c.name}\`)`,
        c.description,
        `Install: \`${c.install}\``,
        `Import from \`@/components/ui/${c.name}\`. Install the theme first (get_guidelines topic "setup").`,
        c.dependencies.length ? `npm dependencies (installed for you): ${c.dependencies.join(", ")}` : "",
        c.related.length ? `Related: ${c.related.join(", ")}` : "",
        c.guide,
        include_schema ? `## Schema\n\n\`\`\`json\n${JSON.stringify(rules[c.name].components, null, 1)}\n\`\`\`` : "",
        ...(c.source ?? []).map((f) => `## Source: ${f.path}\n\n\`\`\`tsx\n${f.content}\n\`\`\``),
      ];
      return md(parts.filter(Boolean).join("\n\n"));
    },
  );

  server.registerTool(
    "get_guidelines",
    {
      title: "Get Opal design guidelines",
      description: "Opal's rules for setup, colours, surfaces, motion, right to left and page layout. Read setup before installing anything, and motion before writing any animation: it lists Opal's moves with their exact values. Read rtl before any Arabic or other right to left screen: it says what flips and what must not.",
      inputSchema: z.object({ topic: z.enum(GUIDELINE_TOPICS as [string, ...string[]]).optional().describe("One section; all sections when empty") }),
      annotations: readOnly,
    },
    async ({ topic }) => md(getGuidelines(topic as Parameters<typeof getGuidelines>[0])),
  );

  server.registerTool(
    "get_template",
    {
      title: "Get an Opal page template",
      description: "How a full Opal screen is built from components: a sales CRM dashboard or an operations admin.",
      inputSchema: z.object({ name: z.enum(["sales", "operations"]) }),
      annotations: readOnly,
    },
    async ({ name }) => md(getTemplate(name) ?? `No template named "${name}".`),
  );

  server.registerTool(
    "check_code",
    {
      title: "Check code that uses Opal",
      description: "Checks a TSX file you wrote with Opal components: props that do not exist, missing required props, values that are not allowed, wrong imports and styles that break right to left, each with its line and a fix. Call it after writing or changing a file, fix what it reports, then call it again. The code is only read, never run or stored.",
      inputSchema: z.object({ code: z.string().max(MAX_CODE).describe("The whole TSX or JSX file, with its imports") }),
      annotations: readOnly,
    },
    async ({ code }) => {
      const { problems, rtl, checked } = checkCode(code);
      const seen = checked.length ? `Checked: ${checked.join(", ")}.` : "No Opal components were found in this code.";
      const sides = rtl.length ? `\n\nRight to left: fix ${rtl.length === 1 ? "this" : "these"} so the screen works in Arabic too.\n\n${rtl.slice(0, 50).map((p) => `- Line ${p.line}: ${p.message}`).join("\n")}${rtl.length > 50 ? `\n\n${rtl.length - 50} more.` : ""}` : "";
      if (!problems.length) return md((checked.length ? `No problems found${rtl.length ? " with the props" : ""}. ${seen} Objects inside lists and the types of variables are not checked, so run TypeScript as well.` : seen) + sides);
      const shown = problems.slice(0, 50);
      const more = problems.length > shown.length ? `\n\n${problems.length - shown.length} more. Fix these first, then check again.` : "";
      return md(`${problems.length} problem${problems.length === 1 ? "" : "s"} found. ${seen}\n\n${shown.map((p) => `- Line ${p.line}: ${p.message}`).join("\n")}${more}${sides}`);
    },
  );

  server.registerTool(
    "search",
    {
      title: "Search Opal",
      description: "Search Opal components, guidelines and templates. Returns ids to pass to fetch.",
      inputSchema: z.object({ query: z.string().describe("What to look for, such as \"drawer\" or \"rtl\"") }),
      annotations: readOnly,
    },
    async ({ query }) => md(JSON.stringify({ results: search(query).map((h) => ({ id: h.id, title: h.title, url: h.url })) })),
  );

  server.registerTool(
    "fetch",
    {
      title: "Fetch an Opal document",
      description: "The full text of a search result, by its id (component:<name>, guideline:<topic> or template:<name>).",
      inputSchema: z.object({ id: z.string() }),
      annotations: readOnly,
    },
    async ({ id }) => {
      const d = fetchById(id);
      if (!d) return { ...md(`Nothing found for id "${id}". Use search first.`), isError: true };
      return md(JSON.stringify({ id: d.id, title: d.title, text: d.text, url: d.url, metadata: { kind: d.kind } }));
    },
  );

  server.registerPrompt(
    "build-with-opal",
    {
      title: "Build a page with Opal",
      description: "Steps to build a screen with Opal UI components.",
      argsSchema: z.object({ page: z.string().describe("The screen to build, such as \"a deals dashboard\"") }),
    },
    ({ page }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Build ${page} with Opal UI. First call get_guidelines with topic "setup" and install the theme. Then call list_components to pick the components you need, and get_component for each one before using it; use only the props it lists. Follow get_guidelines for colours, surfaces, motion, right to left and layout, and use Opal's tokens only, never raw colours. When the code is written, pass each file to check_code and fix what it reports.`,
          },
        },
      ],
    }),
  );
  server.registerPrompt(
    "make-right-to-left",
    {
      title: "Make a screen right to left with Opal",
      description: "Steps to turn a screen into Arabic or another right to left language, without flipping what should stay.",
      argsSchema: z.object({
        screen: z.string().describe("The screen or file, such as \"the orders page\""),
        language: z.string().optional().describe("The language, Arabic when empty"),
      }),
    },
    ({ screen, language }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Make ${screen} work right to left in ${language || "Arabic"} with Opal UI, and keep it working left to right. First call get_guidelines with topic "rtl". Then call get_component for every Opal component on the screen and follow its "Right to left" section. Set dir and lang, replace classes that name a side with logical ones, translate every label including the ones only screen readers hear, and leave time charts, dials and numbers left to right. Pass each file to check_code, fix what it reports, then look at the screen in both directions.`,
          },
        },
      ],
    }),
  );
}
