<div align="center">

<img src="brand/opal-logo.svg" width="96" height="96" alt="Opal UI logo" />

# Opal UI

**Dashboard components, softly animated.**<br/>
Glass panes, coloured KPI tiles, charts, a drag and drop pipeline, toasts, drawers and live flow diagrams for CRM and admin apps.<br/>
Copy any piece into your React project with one command and make it yours.

[![MIT license](https://img.shields.io/badge/license-MIT-a99ff8?style=flat-square)](LICENSE)
[![shadcn registry](https://img.shields.io/badge/shadcn-registry-7fe0d6?style=flat-square)](#install)
[![28 components](https://img.shields.io/badge/components-28-ffd98a?style=flat-square)](#components)
[![React 19](https://img.shields.io/badge/React-19-ffb3cc?style=flat-square)](https://react.dev)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-4-8fd9ff?style=flat-square)](https://tailwindcss.com)

**[Live site: opalui.sikasio.com](https://opalui.sikasio.com)**<br/>
<sub>An open source project by [Sikasio](https://sikasio.com), created by [Mahmoud Omar](https://github.com/MahmoudSayed0).</sub>

[Install](#install) · [Components](#components) · [Options](#options-you-will-use-most) · [Templates](#templates) · [Theming](#theme-tokens) · [Run locally](#run-locally)

<img src="brand/screenshots/landing.jpg" alt="Opal UI landing page: 'Dashboard components, softly animated.' next to a floating opal ring" width="100%" />

</div>

## Why Opal

- **Copy, not install.** Each component lands in your project as a file you own. No package to fight, no lock in.
- **Motion that settles.** Numbers count up, pills stretch and settle, charts draw in, cards land in reading order. Everything respects reduced motion.
- **Six palettes, light and dark.** Swap the whole look with one attribute. Every colour is a CSS variable.
- **Right to left ready.** Built and tested in Arabic and English, so layouts and animations flip, while time charts and numbers stay left to right. Every component page has an English and Arabic switch. [See what flips and what stays](https://opalui.sikasio.com/components/right-to-left).
- **Real dashboards included.** Two full templates show the pieces working together.

## Install

Opal is a [shadcn](https://ui.shadcn.com) registry, so it works in any React 19 project with Tailwind CSS 4 (Next.js, Vite and others).

**1. Set up shadcn** (skip if you already use it)

```bash
npx shadcn@latest init
```

**2. Add the Opal theme** and import it after Tailwind

```bash
npx shadcn@latest add https://opalui.sikasio.com/r/opal-theme.json
```

```css
/* app/globals.css */
@import "tailwindcss";
@import "../styles/opal.css";
```

```tsx
// app/layout.tsx: pick a palette and a theme
<html lang="en" data-palette="opal" data-theme="light">
```

**3. Add any component**

```bash
npx shadcn@latest add https://opalui.sikasio.com/r/kpi-tile.json
```

```tsx
import { KpiTile, MiniBars } from "@/components/ui/kpi-tile";

<KpiTile tone="sky" label="New leads today" value={48} delta={0.214} note="vs yesterday" chart={<MiniBars values={[31, 39, 48]} />} />
```

Swap `kpi-tile` for any name below. Each component brings its own dependencies.

## Components

28 components, each with a live preview, its install command and full source on the components site. Press <kbd>⌘</kbd> <kbd>K</kbd> there to search everything.

**Foundation**

| Component | What it does |
| --- | --- |
| [`rise-text`](src/registry/opal/rise-text.tsx) | Text whose letters rise out of a mask one after another, like the dashboard titles. |
| [`palette-picker`](src/registry/opal/palette-picker.tsx) | Swatch cards to pick a colour palette, with a sliding selection ring. |
| [`theme-toggle`](src/registry/opal/theme-toggle.tsx) | Light and dark switch: the new theme spreads out of the button as a soft wave. |
| [`sweep`](src/registry/opal/sweep.tsx) | A wave of soft light that crosses a card or the whole page and leaves the new content behind it. |

**Layout**

| Component | What it does |
| --- | --- |
| [`page-header`](src/registry/opal/page-header.tsx) | A page title that rises in, with an eyebrow, description and actions. |
| [`detail-drawer`](src/registry/opal/detail-drawer.tsx) | A glass panel that slides in from any edge to show one record. |
| [`panel`](src/registry/opal/panel.tsx) | A glass card with an optional title, description and action. |

**Data display**

| Component | What it does |
| --- | --- |
| [`kpi-tile`](src/registry/opal/kpi-tile.tsx) | A coloured card for one number: it counts up, shows the change and a small chart. |
| [`status-pill`](src/registry/opal/status-pill.tsx) | Tinted labels with a dot or an icon, for badges and table cells. |
| [`empty-state`](src/registry/opal/empty-state.tsx) | What a list shows when there is nothing in it. |
| [`count-up`](src/registry/opal/count-up.tsx) | A number that counts up to its value. |
| [`avatar`](src/registry/opal/avatar.tsx) | A photo or initials on a tint from the name, and a stack of overlapping avatars. |
| [`rating`](src/registry/opal/rating.tsx) | Five stars filled to the value, with an optional review count. |
| [`live-pill`](src/registry/opal/live-pill.tsx) | A mint pill with a pulsing dot for live numbers. |
| [`data-table`](src/registry/opal/data-table.tsx) | A clean table with sortable columns, row hover and an empty message. |
| [`activity-feed`](src/registry/opal/activity-feed.tsx) | A vertical timeline of recent calls, emails and changes. |

**Charts**

| Component | What it does |
| --- | --- |
| [`bar-chart`](src/registry/opal/bar-chart.tsx) | Pill bars with a striped fill, an average line and a glowing lens that fills the bar you point at. |
| [`area-chart`](src/registry/opal/area-chart.tsx) | A soft area chart for one or two series, with a hover tooltip. |
| [`bar-list`](src/registry/opal/bar-list.tsx) | Ranked horizontal bars that grow in one after another. |
| [`gauge`](src/registry/opal/gauge.tsx) | A half circle score from 0 to 100 that sweeps up into place. |

**Navigation**

| Component | What it does |
| --- | --- |
| [`nav-pills`](src/registry/opal/nav-pills.tsx) | Pill navigation whose highlight stretches toward the new item, then settles. |
| [`side-dock`](src/registry/opal/side-dock.tsx) | The dark icon rail: a light circle slides to the active item, with badges and tooltips. |
| [`segmented-control`](src/registry/opal/segmented-control.tsx) | Equal width tabs with a sliding highlight and counts. |

**Inputs**

| Component | What it does |
| --- | --- |
| [`search-input`](src/registry/opal/search-input.tsx) | A round search field with a clear button. |

**CRM**

| Component | What it does |
| --- | --- |
| [`pipeline-board`](src/registry/opal/pipeline-board.tsx) | A deals pipeline: drag cards between stages and the totals update. |

**Feedback**

| Component | What it does |
| --- | --- |
| [`notification-center`](src/registry/opal/notification-center.tsx) | A bell with an unread badge that opens a panel of notices. |
| [`confirm-dialog`](src/registry/opal/confirm-dialog.tsx) | One dialog for every confirmation, with an optional required reason. |
| [`toast`](src/registry/opal/toast.tsx) | Dark pill toasts that rise in, with a tinted icon per tone, actions and loading states. |
| [`status-mark`](src/registry/opal/status-mark.tsx) | A tinted dot that settles into place, then draws its check, cross or sign. |

**Illustrations**

| Component | What it does |
| --- | --- |
| [`flow-diagram`](src/registry/opal/flow-diagram.tsx) | Nodes joined by rounded lines, with a soft pulse travelling along each live connection. |

## Options you will use most

Every component takes plain props, no context or provider. A few that come up often:

| Component | Props |
| --- | --- |
| `kpi-tile` | `tone`, `label`, `value`, `format`, `delta`, `note`, `chart` (MiniBars, Sparkline, MiniRing, Equaliser) |
| `toast` | `<OpalToaster position="bottom-center" dir="auto" expand visibleToasts={4} duration={4000} />`, then `toast.success()`, `toast.promise()` |
| `detail-drawer` | `side` (`start`, `end`, `left`, `right`, `top`, `bottom`), `dir`, `size`, `closeOnBackdrop` |
| `flow-diagram` | `nodes`, `edges`, `pulseDuration` (speed), `pulseLength`, `pulseGlow`, `lineStyle`, `hubStyle`, `dir`, `onNodeClick` |
| `confirm-dialog` | `options` (`title`, `description`, `confirmLabel`, `tone`, `reasonLabel`), `onClose` |

**Right to left.** Components follow `dir="rtl"` on the page. Time charts, dials and numbers stay left to right on purpose; pass `dir="rtl"` to the bar and area charts to mirror them. The flow diagram needs `dir="rtl"` to flip, and the toast and drawer take their own `dir`, so one part of a page can read the other way.

<img src="brand/screenshots/components.jpg" alt="Bar chart component page with a live preview, Preview and Code tabs and the install steps" width="100%" />

### Built with

| Library | Used for | |
| --- | --- | --- |
| [Motion](https://motion.dev) | Animations, counting numbers, layout transitions | installs with each component |
| [Phosphor Icons](https://phosphoricons.com) | Icons | installs with each component |
| [shadcn/ui](https://ui.shadcn.com) | The CLI that copies components in, and the `cn()` helper | needed in your project |
| [Tailwind CSS 4](https://tailwindcss.com) | Styling with the Opal tokens | needed in your project |

## Templates

Whole dashboards built from the components, each with its own layout. Open them live at `/templates`, then copy the folder into your app.

| Template | Layout | Folder |
| --- | --- | --- |
| **Sales CRM** | Top bar with notifications, KPI strip, new deals bar chart, pipeline health gauge and leaderboard, draggable pipeline, searchable deals table, lead sources, activity | [`src/app/templates/sales`](src/app/templates/sales) |
| **Operations admin** | Side dock, coloured KPI tiles, requests chart, orders, join requests, providers, audit log, Arabic and English | [`src/app/(dashboard)`](<src/app/(dashboard)>) |

<img src="public/templates/sales.jpg" alt="Sales CRM template" width="100%" />

<img src="public/templates/operations.jpg" alt="Operations admin template" width="100%" />

## Theme tokens

Every colour is a CSS variable on `<html>`. Two attributes pick the set: `data-palette` (`opal`, `mono`, `pastel`, `ocean`, `sage`, `teal`) and `data-theme` (`light`, `dark`). To make your own palette, copy one `[data-palette]` block in `opal.css` and change the values.

| Token | Used for |
| --- | --- |
| `--op-bg` | Page background |
| `--op-text` | Main text |
| `--op-primary` | Brand colour: highlights, active states |
| `--op-primary-soft` | Tinted backgrounds for brand badges |
| `--op-pill` / `--op-on-pill` | The dark navigation pill and its text |
| `--op-dock` | Side dock and dark panels |
| `--op-sky` `--op-mint` `--op-lemon` `--op-coral` | KPI tile colours |
| `--op-c1` … `--op-c5` | Chart series |
| `--op-up` / `--op-down` / `--op-warn` | Success, danger and warning |

Two extra classes come with the theme: `.op-iridescent` (the drifting opal sheen on the landing headline) and the `pane`, `float` and `well` utilities for the glass surfaces.

## Run locally

```bash
git clone https://github.com/sikasio/opal-ui.git
cd opal-ui
npm install
npm run dev
```

| Page | What is there |
| --- | --- |
| <http://localhost:3000> | Landing page |
| `/components` | Docs: every component with a live preview and its code |
| `/templates` | The full dashboards |

After changing a component, rebuild the registry with `npx shadcn@latest build`.

## Contributing

Issues and pull requests are welcome. Every component page has **Report an issue**, **Request a feature** and **Edit this page** links. Components live in [`src/registry/opal`](src/registry/opal), are listed in [`registry.json`](registry.json) and documented in [`src/lib/docs/components.ts`](src/lib/docs/components.ts).

## Roadmap

More CRM blocks are next: contacts, notes and tasks, inbox and calendar. See [ROADMAP.md](ROADMAP.md).

## License

[MIT](LICENSE). Free for personal and commercial projects. Made by [Sikasio](https://sikasio.com), created by [Mahmoud Omar](https://www.linkedin.com/in/mahmoudsayed0/), on the open source projects listed in [CREDITS.md](CREDITS.md).

If Opal saves you time, a ⭐ on the repo helps other people find it.
