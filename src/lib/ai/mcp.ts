// The Opal MCP server: six read-only tools and one prompt over the shared AI content.
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { closestNames, fetchById, getComponent, getGuidelines, getTemplate, GUIDELINE_TOPICS, listComponents, search } from "./content";

export const OPAL_INSTRUCTIONS =
  'Opal UI is a kit of React components installed with the shadcn CLI. Before installing anything, call get_guidelines with topic "setup" and install the theme first. Before using a component, call get_component and use only the props it lists. Use Opal\'s colour tokens, never raw colours.';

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
      description: "How to use one component: when to use it, its props, an example, do and don't, install command and dependencies. Accepts names like kpi-tile, KpiTile or \"KPI tile\". Set include_source to get the code.",
      inputSchema: z.object({
        name: z.string().describe("Component name, export name or title"),
        include_source: z.boolean().optional().describe("Also return the component's source files"),
      }),
      annotations: readOnly,
    },
    async ({ name, include_source }) => {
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
        ...(c.source ?? []).map((f) => `## Source: ${f.path}\n\n\`\`\`tsx\n${f.content}\n\`\`\``),
      ];
      return md(parts.filter(Boolean).join("\n\n"));
    },
  );

  server.registerTool(
    "get_guidelines",
    {
      title: "Get Opal design guidelines",
      description: "Opal's rules for setup, colours, surfaces, motion, right to left and page layout. Read setup before installing anything.",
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
            text: `Build ${page} with Opal UI. First call get_guidelines with topic "setup" and install the theme. Then call list_components to pick the components you need, and get_component for each one before using it; use only the props it lists. Follow get_guidelines for colours, surfaces, motion and layout, and use Opal's tokens only, never raw colours.`,
          },
        },
      ],
    }),
  );
}
