/** The components listed in the docs, in sidebar order. Each `slug` is a registry item name. */
export interface DocEntry {
  slug: string;
  title: string;
  description: string;
  group: "Foundation" | "Layout" | "Data display" | "Charts" | "Navigation" | "Inputs" | "CRM" | "Feedback" | "Illustrations";
  /** The day it joined the kit (YYYY-MM-DD). Shows a New badge for three weeks. */
  added?: string;
  /** What changed and when, newest first. The latest shows an Updated badge for two weeks. */
  updates?: { date: string; note: string }[];
}

/** The day the kit launched. Components from launch day get no New badge. */
export const LAUNCH = "2026-12-08";

export const GROUPS: DocEntry["group"][] = ["Foundation", "Layout", "Data display", "Charts", "Navigation", "Inputs", "CRM", "Feedback", "Illustrations"];

export const groupSlug = (g: string) => g.toLowerCase().replace(/\s+/g, "-");
export const groupFromSlug = (s: string) => GROUPS.find((g) => groupSlug(g) === s);

/** The page address of a component: /components/<group>/<name>. */
export function docPath(d: Pick<DocEntry, "slug" | "group">): string {
  return `/components/${groupSlug(d.group)}/${d.slug}`;
}

export const docs: DocEntry[] = [
  { slug: "kpi-tile", title: "KPI tile", group: "Data display", description: "A coloured card for one number: it counts up, shows the change and a small chart." },
  { slug: "status-pill", title: "Status pill", group: "Data display", description: "Tinted labels with a dot or an icon, for badges and table cells." },
  { slug: "empty-state", title: "Empty state", group: "Data display", description: "What a list shows when there is nothing in it." },
  { slug: "count-up", title: "Count up", group: "Data display", description: "A number that counts up to its value." },
  { slug: "page-header", title: "Page header", group: "Layout", description: "A page title that rises in, with an eyebrow, description and actions." },
  { slug: "detail-drawer", title: "Detail drawer", group: "Layout", description: "A glass panel that slides in from any edge to show one record.", updates: [{ date: "2026-12-20", note: "New side, dir, size and closeOnBackdrop props." }] },
  { slug: "panel", title: "Panel", group: "Layout", description: "A glass card with an optional title, description and action." },
  { slug: "avatar", title: "Avatar", group: "Data display", description: "A photo or initials on a tint from the name, and a stack of overlapping avatars." },
  { slug: "rating", title: "Rating", group: "Data display", description: "Five stars filled to the value, with an optional review count." },
  { slug: "live-pill", title: "Live pill", group: "Data display", description: "A mint pill with a pulsing dot for live numbers." },
  { slug: "data-table", title: "Data table", group: "Data display", description: "A clean table with sortable columns, row hover and an empty message." },
  { slug: "activity-feed", title: "Activity feed", group: "Data display", description: "A vertical timeline of recent calls, emails and changes." },
  { slug: "bar-chart", title: "Bar chart", group: "Charts", description: "Pill bars with a striped fill, an average line and a glowing lens that fills the bar you point at.", updates: [{ date: "2026-12-23", note: "The highlight now fills each bar from the bottom up, and tooltips read in their own language." }] },
  { slug: "area-chart", title: "Area chart", group: "Charts", description: "A soft area chart for one or two series, with a hover tooltip.", updates: [{ date: "2026-12-23", note: "Pass dir to mirror the time axis. Tooltips now read in their own language." }] },
  { slug: "bar-list", title: "Bar list", group: "Charts", description: "Ranked horizontal bars that grow in one after another." },
  { slug: "gauge", title: "Gauge", group: "Charts", description: "A half circle score from 0 to 100 that sweeps up into place." },
  { slug: "search-input", title: "Search input", group: "Inputs", description: "A round search field with a clear button." },
  { slug: "reorder-list", title: "Reorder list", group: "Inputs", description: "A list people put in order by dragging: the row lifts, the others glide out of its way and it lands softly.", added: "2026-12-29" },
  { slug: "stretch-switch", title: "Stretch switch", group: "Inputs", description: "An on and off switch whose thumb stretches to its new side while the colour spreads behind it.", added: "2026-12-29" },
  { slug: "pipeline-board", title: "Pipeline board", group: "CRM", description: "A deals pipeline: drag cards between stages and the totals update." },
  { slug: "nav-pills", title: "Nav pills", group: "Navigation", description: "Pill navigation whose highlight stretches toward the new item, then settles." },
  { slug: "side-dock", title: "Side dock", group: "Navigation", description: "The dark icon rail: a light circle slides to the active item, with badges and tooltips.", updates: [{ date: "2026-12-20", note: "Two docks on one page no longer share the active highlight." }] },
  { slug: "segmented-control", title: "Segmented control", group: "Navigation", description: "Tabs with a sliding highlight, icons and counts.", updates: [{ date: "2026-12-23", note: "Arrow keys follow the page direction on their own." }, { date: "2026-12-20", note: "The highlight fits each tab exactly, so long labels stay centred and nothing is cut." }, { date: "2026-12-20", note: "Segments can show an icon or logo before the label." }] },
  { slug: "rise-text", title: "Rise text", group: "Foundation", description: "Text whose letters rise out of a mask one after another, like the dashboard titles.", updates: [{ date: "2026-12-23", note: "Keeps its reading order on a page that runs the other way." }] },
  { slug: "palette-picker", title: "Palette picker", group: "Foundation", description: "Swatch cards to pick a colour palette, with a sliding selection ring." },
  { slug: "theme-toggle", title: "Theme toggle", group: "Foundation", description: "Light and dark switch: the new theme spreads out of the button as a soft wave.", updates: [{ date: "2026-12-29", note: "revealTheme can start from any point on screen, and quick presses no longer clash." }] },
  { slug: "notification-center", title: "Notification center", group: "Feedback", description: "A bell with an unread badge that opens a panel of notices." },
  { slug: "toast", title: "Toast", group: "Feedback", description: "Dark pill toasts that rise in, with a tinted icon per tone, actions and loading states.", added: "2026-12-20", updates: [{ date: "2026-12-23", note: "The dot settles into place and the icon draws itself." }] },
  { slug: "status-mark", title: "Status mark", group: "Feedback", description: "A tinted dot that settles into place, then draws its check, cross or sign.", added: "2026-12-23" },
  { slug: "sweep", title: "Sweep", group: "Foundation", description: "A wave of soft light that crosses a card or the whole page and leaves the new content behind it.", added: "2026-12-23" },
  { slug: "flow-diagram", title: "Flow diagram", group: "Illustrations", description: "Nodes joined by rounded lines, with a soft pulse travelling along each live connection.", added: "2026-12-20", updates: [{ date: "2026-12-20", note: "dir mirrors the layout for right to left; ink sets text colour on deep tones." }] },
  { slug: "save-bar", title: "Save bar", group: "Feedback", description: "Rises when something is unsaved, shakes harder each time someone tries to leave, then turns the whole page red.", added: "2026-12-29" },
  { slug: "confirm-dialog", title: "Confirm dialog", group: "Feedback", description: "One dialog for every confirmation, with an optional required reason.", updates: [{ date: "2026-12-20", note: "Keeps its text while it closes, so everything fades out together." }] },
];

/** Where the built registry files are served. Raw GitHub works as soon as the repo is pushed. */
export const REGISTRY_URL =
  process.env.NEXT_PUBLIC_REGISTRY_URL ?? "https://opalui.sikasio.com/r";
export const REPO_URL = "https://github.com/sikasio/opal-ui";
