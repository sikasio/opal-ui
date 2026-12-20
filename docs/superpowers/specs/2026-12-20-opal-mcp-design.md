# Opal MCP and Opal skill

**Date:** 2026-12-20 · **Status:** approved 2026-12-20

## Why

Opal UI (opalui.sikasio.com, github.com/sikasio/opal-ui) is an open source kit of 28 React components installed through the shadcn CLI. People build with AI assistants now, and those assistants don't know Opal. They guess prop names, use random colours instead of Opal's tokens, skip the theme file, and lose the glass and motion style.

The goal is that anyone can tell their AI "build this with Opal" and get it right: the right component, installed the right way, with the right props, colours, motion and right to left behaviour. It should take one step to set up and work in any AI tool. It also shows that Sikasio stands behind the kit, which builds trust.

## Goals

- One hosted MCP server at `https://opalui.sikasio.com/mcp` that any MCP client can use by pasting the URL: Claude (Code, desktop, claude.ai), Cursor, VS Code, Codex, Windsurf, ChatGPT.
- An Opal skill with the same knowledge, for tools that read skills (Claude Code, Codex and others).
- One source of truth for the AI content, so the MCP, the skill and the site never disagree.
- A "Use with AI" page on the docs site with copy-paste setup for each popular client.

## Non-goals

- No accounts, keys or sign-in. The server is public and read-only.
- No code generation or LLM calls on our side. The server hands out knowledge; the user's AI writes the code.
- No knowledge outside Opal (no generic React or Tailwind teaching, no other libraries).
- No local or npm-installed version of the server (option C, rejected).

## Anti-goals (a failure even if it works)

- AI content that drifts from the real components, such as a prop that no longer exists.
- Tool answers so long they flood the AI's context. Each answer stays short and focused.
- An AI that installs Opal pieces without the theme, so they render unstyled.
- Anything that changes how the existing site, registry or install links behave.

## Constraints

- Lives in the existing Next.js 16 site and deploys with it on Vercel. No new infrastructure.
- Stateless (Streamable HTTP), so it runs on Vercel functions.
- Install commands always use `https://opalui.sikasio.com/r/<name>.json`.
- Plain, simple wording in every piece of content, the same voice as the docs.

## Approaches considered

| | Approach | Trade off |
| --- | --- | --- |
| A | Skill only, and rely on shadcn's own MCP for installing | Smallest, but setup is two steps and clients without skill support never see Opal's rules. |
| **B** | **Our own hosted MCP on the site, plus a skill made from the same content** | **One URL to set up, always current, works in web and desktop clients. Chosen by the user.** |
| C | Local MCP published to npm (`npx @sikasio/opal-mcp`) | Works offline, but not in web clients, and every change needs a publish and an update by each user. |

## Design

### Content (the single source)

A folder `ai/` in the repo:

- `ai/guidelines.md`: the Opal rules, in short sections: setup (theme first, `data-palette` and `data-theme` on `<html>`), colours and tokens (`--op-*`, Tailwind names such as `bg-mint`, the four KPI tones, chart series `--op-c1`…`--op-c5`), surfaces (`pane`, `float`, `well`, radius), motion (the calm curve, reduced motion is already handled, don't add extra animation libraries), right to left, and how pages are put together (page header, KPI strip, panels, tables).
- Titles, one line descriptions and groups stay in `src/lib/docs/components.ts`, which already drives the site. The MCP and skill read them from there, so the site doesn't change.
- `ai/components/<slug>.md`, one per registry item (except `opal-theme`, which the setup guideline covers), holding only what the site doesn't have: what it is for, when not to use it, props with types and defaults, one short example, and do's and don'ts.
- Templates are described in `ai/templates/<name>.md` (sales CRM, operations admin): the layout section by section, which registry components to put together for each section, and links to the template's source on GitHub for reference. The templates aren't installable and the operations admin uses in-repo copies, so the AI rebuilds the layout from registry components instead of copying files.

Every component in `registry.json` must have a guide. A check fails the build if one is missing or names a prop the component doesn't export.

### MCP server

Route `src/app/mcp/route.ts` (served at `/mcp`), built with `mcp-handler` and `@modelcontextprotocol/sdk`. Tools:

| Tool | Input | Returns |
| --- | --- | --- |
| `list_components` | optional `group` | Name, title, one line description and group for each component |
| `get_component` | `name`, optional `include_source` | The guide, the install command, dependencies; the source code only when asked |
| `get_guidelines` | optional `topic` (setup, colors, surfaces, motion, rtl, layout) | That section, or all of it |
| `get_template` | `name` (sales, operations) | The layout, the registry components for each section, and GitHub links to the source |
| `search` | `query` | Matching components, guideline sections and templates, each with an id |
| `fetch` | `id` | The full text for one search result |

`search` and `fetch` are there because ChatGPT's normal connectors and deep research only use tools with those two names. Other clients use the named tools.

Server instructions (sent when a client connects) tell the AI: call `get_guidelines` with `setup` before installing anything, and `get_component` before using a component.

One prompt, `build-with-opal`, that takes a short description of the page and walks the AI through guidelines, components and install.

### Skill

`skills/opal-ui/SKILL.md` with `references/` generated from the same `ai/` folder by a script, committed to the repo so tools that install skills from GitHub can find it. The skill folder is also offered as a download from the Use with AI page.

### Site

- A "Use with AI" page in the docs, with setup snippets for Claude Code, Claude desktop and claude.ai, Cursor, VS Code, Codex and ChatGPT, plus the skill.
- `llms.txt` at the site root pointing to the guidelines and the component guides, for tools that read it.
- A short "Use with AI" section in the README.

### SEO and GEO (added with the user's approval)

- `src/app/sitemap.ts` and `src/app/robots.ts`: list the landing page, every component page, templates and the Use with AI page; allow search and AI crawlers (Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot); keep the demo screens (`/login`, `/dashboard`, `/orders`, `/applications`, `/providers` and the other demo routes) out with `noindex`.
- `metadataBase` set to `https://opalui.sikasio.com` and a canonical URL on every page.
- Component page titles and descriptions written for search, such as "React KPI Tile Component" with what it does, built from `components.ts`.
- Open Graph and X share images: one for the site and one per component page, generated with Next's image route in the Opal style.
- JSON-LD: `SoftwareSourceCode` for the kit (MIT, React, publisher Sikasio, author Mahmoud Omar, repo link) and `TechArticle` or similar per component page.
- GEO: `llms.txt` (and `llms-full.txt` with every guide), clear answer-first copy at the top of each component page, and a short FAQ on the landing page (free, Next.js and Vite, RTL, how to install, use with AI) with `FAQPage` data.
- Out of the code, for the user to do: Google Search Console and Bing Webmaster Tools with the sitemap, a listing in the shadcn registry directory and awesome lists, and a launch post. Claude drafts the text; the user posts.
- A small MCP setup box on every component page that links to the Use with AI page.

## Decided with the user

- Approach B: our own hosted server, plus a skill from the same content.
- Keep it small and inside Opal's scope.
- Lives at opalui.sikasio.com, under Sikasio.
- Add SEO and GEO and the MCP setup on the site to the same plan.

## Calls made by Claude after review

- Site data stays in `components.ts`; `ai/` only adds what the site lacks.
- Templates are described, not served as source.
- `search` and `fetch` added so ordinary ChatGPT works.
- `opal-theme` has no component guide.

## Left to the builder

- Exact wording of each guide, as long as it is short and accurate.
- The format of the generated skill references.
- How the drift check reads props (TypeScript compiler API, or a simpler parse).
- Tests: unit tests for the tools and the drift check, plus a live check with an MCP client before announcing it.
