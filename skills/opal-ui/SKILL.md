---
name: opal-ui
description: Build React dashboard and CRM screens with Opal UI components (KPI tiles, charts, tables, pipeline board, toasts, drawers, flow diagrams). Use when the user mentions Opal or Opal UI, or asks for a dashboard, or for an Arabic or right to left (RTL) screen, in a project that has components/ui from opalui.sikasio.com or styles/opal.css.
---

# Opal UI

Opal UI is a kit of React components installed with the shadcn CLI. The code lands in `components/ui/<name>.tsx` and the user owns it.

## How to work

1. Read `references/guidelines.md` (setup section first). Install the theme before any component: `npx shadcn@latest add https://opalui.sikasio.com/r/opal-theme.json`, then import `styles/opal.css` after Tailwind.
2. Pick components from the list below. Before using one, read `references/components/<name>.md` and use only the props it lists.
3. Use Opal's colour tokens and surfaces (`pane`, `well`, `tile-*`), never raw colours.
4. Before writing any animation, read the motion section of `references/guidelines.md` and use one of its named moves with the exact values. Prefer the ready made component next to each move.
5. Build every screen for both directions. Use logical classes (`ms-`, `pe-`, `start-`), read the "Right to left" section of each component, and read the rtl section of `references/guidelines.md` before any Arabic, Hebrew, Persian or Urdu screen. Layout, bars and flows flip; time charts, dials and numbers do not.
6. For a full screen, follow `references/template-sales.md` or `references/template-operations.md`.

If the Opal MCP server is connected (https://opalui.sikasio.com/mcp), its tools give the same content. After writing a file that uses Opal, pass it to `check_code` and fix what it reports.

## Components

- `activity-feed`: A vertical timeline of recent calls, emails and changes.
- `area-chart`: A soft area chart for one or two series, with a hover tooltip.
- `avatar`: A photo or initials on a tint from the name, and a stack of overlapping avatars.
- `bar-chart`: Pill bars with a striped fill, an average line and a glowing lens that fills the bar you point at.
- `bar-list`: Ranked horizontal bars that grow in one after another.
- `confirm-dialog`: One dialog for every confirmation, with an optional required reason.
- `count-up`: A number that counts up to its value.
- `data-table`: A clean table with sortable columns, row hover and an empty message.
- `detail-drawer`: A glass panel that slides in from any edge to show one record.
- `empty-state`: What a list shows when there is nothing in it.
- `flow-diagram`: Nodes joined by rounded lines, with a soft pulse travelling along each live connection.
- `gauge`: A half circle score from 0 to 100 that sweeps up into place.
- `kpi-tile`: A coloured card for one number: it counts up, shows the change and a small chart.
- `live-pill`: A mint pill with a pulsing dot for live numbers.
- `nav-pills`: Pill navigation whose highlight stretches toward the new item, then settles.
- `notification-center`: A bell with an unread badge that opens a panel of notices.
- `page-header`: A page title that rises in, with an eyebrow, description and actions.
- `palette-picker`: Swatch cards to pick a colour palette, with a sliding selection ring.
- `panel`: A glass card with an optional title, description and action.
- `pipeline-board`: A deals pipeline: drag cards between stages and the totals update.
- `rating`: Five stars filled to the value, with an optional review count.
- `reorder-list`: A list people put in order by dragging: the row lifts, the others glide out of its way and it lands softly.
- `rise-text`: Text whose letters rise out of a mask one after another, like the dashboard titles.
- `save-bar`: Rises when something is unsaved, shakes harder each time someone tries to leave, then turns the whole page red.
- `search-input`: A round search field with a clear button.
- `segmented-control`: Tabs with a sliding highlight, icons and counts.
- `side-dock`: The dark icon rail: a light circle slides to the active item, with badges and tooltips.
- `status-mark`: A tinted dot that settles into place, then draws its check, cross or sign.
- `status-pill`: Tinted labels with a dot or an icon, for badges and table cells.
- `stretch-switch`: An on and off switch whose thumb stretches to its new side while the colour spreads behind it.
- `sweep`: A wave of soft light that crosses a card or the whole page and leaves the new content behind it.
- `theme-toggle`: Light and dark switch: the new theme spreads out of the button as a soft wave.
- `toast`: Dark pill toasts that rise in, with a tinted icon per tone, actions and loading states.
