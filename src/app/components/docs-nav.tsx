"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  BellRinging,
  ChartBar,
  Compass,
  CursorClick,
  DownloadSimple,
  FlowArrow,
  Hash,
  House,
  Kanban,
  Layout,
  MagnifyingGlass,
  Megaphone,
  Palette,
  SidebarSimple,
  Sparkle,
  TextAa,
  SquaresFour,
  Translate,
  X,
  type IconProps,
} from "@phosphor-icons/react";
import { docIcon } from "@/lib/docs/icons";
import { docPath, type DocEntry } from "@/lib/docs/components";
import type { Badge } from "@/lib/docs/badges";
import { cn } from "@/lib/utils";
import { DetailDrawer } from "@/registry/opal/detail-drawer";

type Item = { slug: string; title: string; group: DocEntry["group"]; badge?: Badge };
type NavLink = { href: string; title: string; icon?: ComponentType<IconProps>; badge?: string };

const ease = [0.22, 1, 0.36, 1] as const;

/** The pages every reader starts with. */
const getStarted: NavLink[] = [
  { href: "/components", title: "Introduction", icon: House },
  { href: "/components/installation", title: "Installation", icon: DownloadSimple },
  { href: "/components/mcp", title: "MCP and AI", icon: Sparkle, badge: "New" },
  { href: "/components/right-to-left", title: "Right to left", icon: Translate, badge: "New" },
  { href: "/components/font", title: "Font", icon: TextAa, badge: "New" },
  { href: "/components/browse", title: "Browse all", icon: SquaresFour },
  { href: "/templates", title: "Templates", icon: Layout },
  { href: "/components/whats-new", title: "What's new", icon: Megaphone },
];

const groupIcon: Record<string, ComponentType<IconProps>> = {
  Foundation: Palette,
  Layout: SidebarSimple,
  "Data display": Hash,
  Charts: ChartBar,
  Navigation: Compass,
  Inputs: CursorClick,
  CRM: Kanban,
  Feedback: BellRinging,
  Illustrations: FlowArrow,
};

/** Opal shimmer for the active pill on small screens: the palette's tile colours, softened. */
const shimmer =
  "linear-gradient(120deg, color-mix(in srgb, var(--op-sky) 55%, transparent), color-mix(in srgb, var(--op-mint) 45%, transparent) 55%, color-mix(in srgb, var(--op-coral) 50%, transparent))";

export function DocsNav({ groups, items, variant = "side", inDrawer = false }: { groups: string[]; items: Item[]; variant?: "side" | "bar"; inDrawer?: boolean }) {
  const path = usePathname();
  const reduce = useReducedMotion();
  const [group, setGroup] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const groupIndex = group ? groups.indexOf(group) + 1 : 0;

  // The group highlight measures its own button, so nothing else on the page can move it.
  useLayoutEffect(() => {
    const b = picker.current?.querySelectorAll<HTMLButtonElement>("button")[groupIndex];
    if (b) setMark({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight });
  }, [groupIndex, variant]);

  // Fetch the live previews in the background, so the first component opens without waiting.
  useEffect(() => {
    const id = window.setTimeout(() => void import("./previews"), 300);
    return () => window.clearTimeout(id);
  }, []);

  // Keep the current page in view inside the sidebar.
  useEffect(() => {
    scroller.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [path]);

  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return items.filter((i) => (!group || i.group === group) && (!k || i.title.toLowerCase().includes(k) || i.slug.includes(k)));
  }, [items, group, q]);

  if (variant === "bar") {
    const all: NavLink[] = [...getStarted, ...items.map((i) => ({ href: docPath(i), title: i.title, icon: docIcon[i.slug] }))];
    return (
      <nav aria-label="Docs" className="thin-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {all.map((i) => {
          const on = path === i.href;
          const I = i.icon;
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-current={on ? "page" : undefined}
              className={cn(
                "inline-flex flex-none items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors duration-300",
                on ? "text-ink shadow-[inset_0_0_0_1px_var(--op-line-2)]" : "bg-glass-2 text-muted-foreground",
              )}
              style={on ? { background: shimmer } : undefined}
            >
              {I && <I className="size-4" weight="duotone" />}
              {i.title}
            </Link>
          );
        })}
      </nav>
    );
  }

  const row = (l: NavLink) => {
    const on = path === l.href;
    const I = l.icon;
    return (
      <Link
        key={l.href}
        href={l.href}
        aria-current={on ? "page" : undefined}
        className={cn(
          "group relative flex items-center gap-2.5 rounded-[14px] px-2.5 py-2 text-sm outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[var(--op-primary)]",
          on ? "font-semibold text-ink" : "text-muted-foreground hover:bg-glass-2 hover:text-ink",
        )}
      >
        {on && (
          <motion.span
            layoutId="docs-active"
            aria-hidden
            className="absolute inset-0 rounded-[14px] bg-surface shadow-[0_6px_18px_-10px_rgba(20,20,50,.35),inset_0_0_0_1px_var(--op-line)]"
            transition={reduce ? { duration: 0 } : { duration: 0.45, ease }}
          />
        )}
        {I && (
          <I
            className={cn("relative size-[18px] flex-none transition-colors duration-300", on ? "text-primary" : "text-faint group-hover:text-ink")}
            weight={on ? "fill" : "duotone"}
          />
        )}
        <span className="relative min-w-0 flex-1 truncate">{l.title}</span>
        {l.badge && (
          <span className={cn("relative rounded-full px-2 py-0.5 text-xs font-semibold", l.badge === "Updated" ? "bg-info-soft text-info" : "bg-brand-soft text-primary")}>{l.badge}</span>
        )}
      </Link>
    );
  };

  const heading = (t: string, n?: number) => (
    <p className="flex items-center justify-between px-2.5 pb-1 text-xs font-semibold text-faint">
      {t}
      {n !== undefined && <span className="num">{n}</span>}
    </p>
  );

  const filtering = Boolean(q.trim()) || Boolean(group);
  type Flat = { key: string; kind: "head"; title: string; n?: number } | { key: string; kind: "row"; link: NavLink };
  const flat: Flat[] = [
    ...(filtering ? [] : [{ key: "h-start", kind: "head" as const, title: "Get started" }, ...getStarted.map((l) => ({ key: l.href, kind: "row" as const, link: l }))]),
    ...groups.flatMap((g) => {
      const list = shown.filter((i) => i.group === g);
      if (!list.length) return [];
      return [
        { key: `h-${g}`, kind: "head" as const, title: g, n: list.length },
        ...list.map((i) => ({ key: i.slug, kind: "row" as const, link: { href: docPath(i), title: i.title, icon: docIcon[i.slug], badge: i.badge } })),
      ];
    }),
  ];

  return (
    <nav aria-label="Docs" className={cn("grid gap-2.5", inDrawer ? "" : "pane rounded-[28px] p-2.5")}>
      <Link
        href="/components/browse"
        className="well flex items-center gap-2.5 rounded-[18px] px-3 py-2.5 text-sm font-semibold text-ink outline-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[var(--op-primary)] active:scale-[0.98]"
      >
        <SquaresFour className="size-[18px] text-primary" weight="duotone" />
        Browse all components
      </Link>

      <div ref={picker} role="group" aria-label="Filter by group" className="well relative grid grid-cols-5 gap-1 rounded-[18px] p-1">
        {mark && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 rounded-[14px] bg-surface shadow-[0_4px_12px_-8px_rgba(20,20,50,.4),inset_0_0_0_1px_var(--op-line)]"
            initial={false}
            animate={{ x: mark.x, y: mark.y, width: mark.w, height: mark.h }}
            transition={reduce ? { duration: 0 } : { duration: 0.4, ease }}
          />
        )}
        {[null, ...groups].map((g) => {
          const on = group === g;
          const I = (g && groupIcon[g]) || SquaresFour;
          const label = g ?? "All groups";
          return (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={on}
              onClick={() => setGroup(on ? null : g)}
              className={cn(
                "relative grid h-9 place-items-center rounded-[14px] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--op-primary)]",
                on ? "text-primary" : "text-faint hover:text-ink",
              )}
            >
              <I className="relative size-[18px]" weight={on ? "fill" : "duotone"} />
            </button>
          );
        })}
      </div>

      <label className="well flex items-center gap-2 rounded-[18px] px-3 py-2.5 text-sm focus-within:ring-2 focus-within:ring-[var(--op-primary)]">
        <MagnifyingGlass className="size-4 flex-none text-faint" />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQ("");
          }}
          placeholder={`Filter ${items.length} components`}
          aria-label="Filter components"
          className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
        />
        {q && (
          <button
            type="button"
            aria-label="Clear filter"
            onClick={() => {
              setQ("");
              input.current?.focus();
            }}
            className="text-faint transition-colors duration-300 hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}
      </label>

      <div ref={scroller} className={cn("thin-scroll -mx-0.5 overflow-y-auto px-0.5 pb-1", inDrawer ? "" : "max-h-[calc(100dvh-320px)]")}>
        <LayoutGroup id="docs-list">
          <AnimatePresence initial={false} mode="popLayout">
            {flat.map((r) => (
              <motion.div
                key={r.key}
                layout={reduce ? false : "position"}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.15 } }}
                transition={{ duration: reduce ? 0 : 0.35, ease }}
                className={r.kind === "head" ? "pt-3 first:pt-0" : undefined}
              >
                {r.kind === "head" ? heading(r.title, r.n) : row(r.link)}
              </motion.div>
            ))}
          </AnimatePresence>
        </LayoutGroup>
        {!flat.length && <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">No component matches “{q}”.</p>}
      </div>
    </nav>
  );
}

/** On phones: a bar with the current page that opens the whole sidebar in a drawer. */
export function DocsMenu({ groups, items }: { groups: string[]; items: Item[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(path);
  if (at !== path) {
    // Close after a link is chosen.
    setAt(path);
    setOpen(false);
  }
  const current = getStarted.find((l) => l.href === path)?.title ?? items.find((i) => docPath(i) === path)?.title ?? "Docs";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className="pane flex w-full items-center gap-3 rounded-[20px] px-4 py-3 text-start text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--op-primary)] active:scale-[0.99]"
      >
        <SidebarSimple className="size-5 text-primary" weight="duotone" />
        <span className="grid min-w-0 flex-1">
          <span className="text-xs font-semibold text-faint">Docs</span>
          <span className="truncate font-semibold text-ink">{current}</span>
        </span>
        <span className="rounded-full bg-glass-2 px-3 py-1 text-xs font-semibold text-muted-foreground shadow-[inset_0_0_0_1px_var(--op-line)]">Menu</span>
      </button>
      <DetailDrawer open={open} onClose={() => setOpen(false)} side="start" size={340} title="Docs" description={`${items.length} components`}>
        <DocsNav groups={groups} items={items} inDrawer />
      </DetailDrawer>
    </>
  );
}
