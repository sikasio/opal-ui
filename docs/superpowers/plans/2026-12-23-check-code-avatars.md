# Check my code, do and don't, Opal avatars, what's new

**Date:** 2026-12-23 · **Asked for by:** two developers under the launch post, and Mahmoud

**Goal:** an AI that writes a wrong Opal prop is told so before the person sees the code.

## 1. `check_code` (MCP tool)

Input: `code`, one TSX or JSX file as text (100,000 characters at most). Read only: the code is parsed, never run or stored.

It reports, with line numbers and a suggestion:

| Problem | Example |
| --- | --- |
| A prop that does not exist | `<KpiTile trend={0.2} />`: did you mean `delta`? |
| A required prop that is missing | `<KpiTile label="Leads" />` has no `value` |
| A value that is not allowed | `tone="purple"`: use sky, mint, lemon or coral |
| The wrong kind of value | `value="48"` should be a number |
| A name the component file does not export | `import { KPITile }` |
| An Opal component used without an import | `<Gauge />` |

It stays quiet when it cannot know: spreads (`{...props}`), variables, and components that are not Opal's.
It does not replace TypeScript: objects inside lists and types of variables are not checked.

**Where the rules come from:** `scripts/read-props.mts` reads the real components with the TypeScript checker during
`npm run ai`, so the rules cannot drift from the code. `get_component` can return them with `include_schema`.

**Files:** `scripts/read-props.mts`, `scripts/build-ai.mts`, `src/lib/ai/{types,generated,check,mcp}.ts`, `tests/ai/check.test.ts`

## 2. Do and don't on every component page

The rules exist in `ai/components/*.md` but only AIs see them. Show them on the page as two lists.
Every guide needs at least one do and one don't; a test holds that.

## 3. Opal avatars (waiting: Codex reached its usage limit until 2026-12-27)

Twelve pictures made with Codex, in two styles: people and gems. The prompt is kept in `brand/avatars/PROMPT.md`.
Files are served from `/avatars/<name>.webp`. `Avatar` gets an `art` prop: a picture name, or `"gem"` to pick one from the name.
People are never picked automatically, because a guess from a name can be wrong about a person.

## 4. Bar chart

The highlight fills the bar from the bottom up instead of sliding in from the side.

## 5. What's new

A page at `/components/whats-new`, a link to it on the home page, and a LinkedIn post.

## Done when

Tests, lint and build pass; `check_code` finds nothing wrong in the examples in our own guides; the pages are checked in light,
dark, right to left and on a phone.
