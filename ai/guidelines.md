# Opal UI guidelines

Opal UI by Sikasio is a kit of React components for CRM and admin dashboards. Components are copied into the project with the shadcn CLI, so the user owns the code. Follow these rules when building with Opal.

## setup

Opal needs React 19, Tailwind CSS 4 and the shadcn CLI. Install the theme first, every time, before any component. Without it, components render unstyled.

1. If the project has no `components.json`, run `npx shadcn@latest init`.
2. Install the theme: `npx shadcn@latest add https://opalui.sikasio.com/r/opal-theme.json`
3. Import it right after Tailwind in the global stylesheet:

```css
@import "tailwindcss";
@import "../styles/opal.css";
```

4. Pick a palette and a theme on `<html>`: `<html lang="en" data-palette="opal" data-theme="light">`. Palettes: `opal`, `mono`, `pastel`, `ocean`, `sage`, `teal`. Themes: `light`, `dark`.
5. Add components by name: `npx shadcn@latest add https://opalui.sikasio.com/r/<name>.json`. They land in `components/ui/<name>.tsx` and import as `@/components/ui/<name>`. Each brings its own npm dependencies (usually `motion` and `@phosphor-icons/react`).

## colors

Use Opal's tokens. Never use raw hex values, Tailwind palette colours like `bg-blue-500`, or gradients you made up.

- Text: `text-ink` (main), `text-muted-foreground` (secondary), `text-faint` (hints).
- Surfaces: `bg-surface`, `bg-surface-2`, `bg-well`; borders `border-line` and `border-line-2`.
- Brand: `bg-brand`, `bg-brand-soft`, `text-primary`.
- The four KPI tones: `sky`, `mint`, `lemon`, `coral` (`bg-sky`, `bg-mint`, `bg-lemon`, `bg-coral`). Use them for KPI tiles, chips and flow diagram nodes, one tone per meaning.
- Status: `success`, `warning`, `danger`, `info` and their `-soft` versions (`bg-success-soft text-success`).
- Dark pill and dock: `bg-pill text-on-pill`.
- Charts: series colours `var(--op-c1)` to `var(--op-c5)` in that order.
- In inline styles and SVG, use the CSS variables: `var(--op-sky)`, `var(--op-text)`, `var(--op-line)`.

## surfaces

Opal is soft glass on a light mesh background.

- `pane` for cards that sit on the page, `float` for things that float above it (drawers, popovers), `well` for inset areas inside a card.
- Prefer the `panel` component for any titled card instead of building one.
- Corners are round: cards around 24px, inner items smaller by the gap between them. Pills and buttons are fully rounded.
- No heavy borders or drop shadows of your own; the utilities already carry the rim and shadow.

## motion

- Components already animate: numbers count up, bars grow, cards land in order, the toast rises. Do not wrap them in extra animations or add another animation library.
- When you add motion of your own, use Motion (`motion/react`) with the curve `[0.22, 1, 0.36, 1]`, about 0.3 to 0.6 seconds, and animate only `transform` and `opacity`.
- Pass `index` (KPI tile) or keep list order so entrances stagger in reading order.
- Reduced motion is handled inside the components. Respect it in your own code with `useReducedMotion()`.

## rtl

- Opal works in Arabic and other right to left languages. Set `dir="rtl"` and `lang="ar"` on `<html>` and layouts, charts and animations flip.
- Use logical classes in your own code: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`. Never `ml-`, `mr-`, `left-`, `right-` for layout.
- `toast`, `detail-drawer`, `flow-diagram`, `segmented-control` and `bar-chart` also take their own `dir`, so one part of a page can read the other way.
- Keep numbers, prices and codes left to right inside RTL text with `<span dir="ltr">`.

## layout

A typical Opal screen, top to bottom:

1. `page-header` with an eyebrow, the title, one line of description and the main actions.
2. A row of three or four `kpi-tile`s, each a different tone, with a small chart.
3. A grid of `panel`s: a chart (`bar-chart` or `area-chart`) next to a ranking (`bar-list`, `gauge`).
4. The main list in a `data-table` or a `pipeline-board`, with `search-input` and `segmented-control` above it.
5. Details open in a `detail-drawer`; confirmations use `confirm-dialog`; results show as a `toast`.

Navigation is `side-dock` (icon rail) or `nav-pills` (top bar). Empty lists show an `empty-state`. Keep one primary action per screen.
