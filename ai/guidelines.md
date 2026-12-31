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

4. Optional: install Opal's font with `npx shadcn@latest add https://opalui.sikasio.com/r/opal-font.json` and add `@import "../styles/opal-font.css";` before the `opal.css` import. It covers English and Arabic and works offline. Without it, the theme uses Urbanist and Tajawal if the project loads them.
5. Pick a palette and a theme on `<html>`: `<html lang="en" data-palette="opal" data-theme="light">`. Palettes: `opal`, `mono`, `pastel`, `ocean`, `sage`, `teal`. Themes: `light`, `dark`.
6. Add components by name: `npx shadcn@latest add https://opalui.sikasio.com/r/<name>.json`. They land in `components/ui/<name>.tsx` and import as `@/components/ui/<name>`. Each brings its own npm dependencies (usually `motion` and `@phosphor-icons/react`).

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

Opal motion is calm: things settle, fill, draw or slide, and nothing bounces. The one exception is Shake, for stopping someone who is about to lose work. Every animation in an Opal screen uses the moves below, so the page feels like one piece.

- Components already animate: numbers count up, bars grow, cards land in order, the toast icon draws itself. Do not wrap them in extra animations or add another animation library.
- When you add motion of your own, use Motion (`motion/react`), pick the closest move below and copy its values. Do not invent a new curve, and do not use springs, bounce or overshoot.
- Animate only `transform`, `opacity`, `clip-path` and SVG `pathLength`.
- Reduced motion is handled inside the components. Respect it in your own code with `useReducedMotion()`: show the end state, or fade in 0.2 seconds.

CALM is `[0.22, 1, 0.36, 1]`, in CSS `cubic-bezier(0.22, 1, 0.36, 1)`. EXPO is `[0.16, 1, 0.3, 1]`. DRAW is `[0.65, 0, 0.35, 1]`.

| Move | Use it when | From, to | Time and curve | Ready made |
| --- | --- | --- | --- | --- |
| Rise | A card, row or title enters | `y: 14, opacity: 0` to rest | 0.6 s CALM, next item 0.08 s later | `kpi-tile` with `index`; `rise-text` for titles |
| Settle | A dot, badge or icon appears | `scale: 0.4, opacity: 0` to rest | 0.5 s CALM | `status-mark` |
| Draw | A check, cross or line confirms something | `pathLength: 0` to `1`, round caps | 0.55 s DRAW, starting 0.2 s after the dot; next stroke 0.16 s later | `status-mark`, `toast` |
| Fill | A bar or meter is chosen or loads | `y: "100%"` to `"0%"` inside a clipped shape, bottom up | on load 1 s EXPO; when chosen 0.65 s CALM in, 0.45 s out | `bar-chart`, `kpi-tile` charts |
| Slide | The highlight moves to another tab or item | one shared pill moves, never two that fade | 0.5 s EXPO | `nav-pills`, `segmented-control`, `side-dock` |
| Count | A number changes | old value to new value | 1.2 s, curve `[0.33, 1, 0.68, 1]` | `count-up` |
| Sweep | One big change: language, plan, finished step | a wave of soft light crosses from the press; with `gravity` the old content is pulled in first | 3 s, plus 0.9 s for the pull | `sweep` |
| Stretch | A thumb or pill crosses to its other side | the front edge leaves first, the back edge catches up | front 0.26 s CALM, back 0.46 s DRAW | `stretch-switch` |
| Lift | A row is picked up and dropped | `scale: 1` to `1.025` with a deep shadow; the others glide | 0.4 s CALM, neighbours 0.45 s | `reorder-list` |
| Shake | Someone leaves with unsaved work, or presses something locked | side to side, fading out | 0.42 s for a locked control; 0.45 to 1.05 s in the save bar, stronger each try | `save-bar`, `stretch-switch` with `locked` |
| Leave | A tooltip, menu or message closes | fade out in place | 0.12 to 0.3 s, quicker than it came | |
| Drawer | A panel opens from an edge | in from its edge, back the same way | 0.5 s CALM, backdrop 0.3 s | `detail-drawer` |

A dot that settles and a check that draws, for your own elements:

```tsx
const CALM = [0.22, 1, 0.36, 1] as const;
const DRAW = [0.65, 0, 0.35, 1] as const;

<motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: CALM }}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <motion.path d="M5.5 12.8 L10.2 17.3 L18.8 7.4" initial={{ pathLength: 0, pathSpacing: 2 }} animate={{ pathLength: 1, pathSpacing: 2 }} transition={{ duration: 0.55, ease: DRAW, delay: 0.2 }} />
  </svg>
</motion.span>
```

`pathSpacing: 2` keeps a round cap from showing as a dot at the far end while the line draws.

One thing moves at a time: a screen has one entrance, and then only what the person touches moves.

## rtl

Right to left is a first class direction in Opal. Build every screen so it works in both directions, even when only one is asked for. Each component's guide has its own "Right to left" section: read it.

Start with these:

1. Set `dir="rtl"` and `lang="ar"` on `<html>`. In one section only, set both on its wrapper. `lang` matters as much as `dir`: it turns off letter spacing, which breaks joined letters.
2. Use logical classes only: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `rounded-s-`, `rounded-e-`, `border-s`, `border-e`. Never `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`. Centring with `left-1/2 -translate-x-1/2` is fine.
3. Keep the order of items the same in both languages. The browser puts the first one on the right.
4. Translate every word a component takes, including the ones only screen readers hear, such as `closeLabel`, `clearLabel` and `label`.

What flips and what does not:

| Part | On a right to left page | What to do |
| --- | --- | --- |
| Layout, text, navigation, tables, drawers | Flips | Logical classes |
| Ranked and progress bars (`bar-list`), stars (`rating`) | Flips, fills from the right | Nothing |
| Stages, steps and flows (`pipeline-board`, `flow-diagram`) | Flips | Pass `dir="rtl"` to `flow-diagram`; it does not follow the page |
| Arrows and carets that mean next, back or open | Flips | `rtl:-scale-x-100` on the icon |
| Things that slide in from a side | Flips, from the side they sit on | `side="start"` or `"end"`, or negate `x` |
| Left and right arrow keys | Flips, they follow what is on screen | Nothing in Opal; swap them in your own code |
| Time charts (`area-chart`, `bar-chart`, small charts in `kpi-tile`) | Stays, time runs left to right | Nothing |
| Dials (`gauge`) | Stays | Nothing |
| Numbers, prices, phone numbers, emails, links, code | Stays | `<span dir="ltr">` |
| Checks, clocks, logos, play and media buttons | Stays | Nothing |

If a team wants time to run right to left, pass `dir="rtl"` to every `bar-chart` and `area-chart` in the product. Never mix the two directions.

Text, numbers and type:

- Letters join in Arabic. Never space them with `tracking-`, never animate them one by one, never use uppercase or italics for emphasis. Use weight.
- Arabic letters have marks above and below, so give text at least `leading-normal` and avoid `overflow-hidden` on tight lines. A text mask needs `-m-[.5em] p-[.5em]`, or it cuts the dots under ي and the tail of ح.
- Use `opal-font`, which has English and Arabic in one family. With other fonts, pick one that has Arabic, such as Tajawal, and list it after the Latin one. With `next/font`, set `adjustFontFallback: false` on the Latin font: its automatic fallback is Arial, which has Arabic letters and hides the Arabic font.
- Use `dir="auto"` where people type or where the language is not known: names, messages, comments, search.
- Put `tabular-nums` on numbers that sit in a column (tables, lists), so they line up. Leave it off big single numbers, such as KPI tiles.
- Format dates and money with `Intl` and the locale, such as `ar-EG`. Choose one kind of digits, 123 or ١٢٣, for the whole product.
- Inside a part that stays left to right, such as a chart, put `dir="auto"` on every label. Without it "15 ديسمبر" is drawn in the wrong order.
- Build a sentence with a number in it as one translated text. Do not join pieces in code.

Check before you finish: open the page in both directions, look for anything stuck to the wrong side, tab through it with the keyboard, and look at it on a phone.

## layout

A typical Opal screen, top to bottom:

1. `page-header` with an eyebrow, the title, one line of description and the main actions.
2. A row of three or four `kpi-tile`s, each a different tone, with a small chart.
3. A grid of `panel`s: a chart (`bar-chart` or `area-chart`) next to a ranking (`bar-list`, `gauge`).
4. The main list in a `data-table` or a `pipeline-board`, with `search-input` and `segmented-control` above it.
5. Details open in a `detail-drawer`; confirmations use `confirm-dialog`; results show as a `toast`.

Navigation is `side-dock` (icon rail) or `nav-pills` (top bar). Empty lists show an `empty-state`. Keep one primary action per screen.
