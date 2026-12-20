"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
  Palette,
  SidebarSimple,
  Sparkle,
  SquaresFour,
  X,
  type IconProps,
} from "@phosphor-icons/react";
import { docIcon } from "@/lib/docs/icons";
import { cn } from "@/lib/utils";

type Item = { slug: string; title: string; group: string };
type NavLink = { href: string; title: string; icon?: ComponentType<IconProps>; badge?: string };

const ease = [0.22, 1, 0.36, 1] as const;

/** The pages every reader starts with. */
const getStarted: NavLink[] = [
  { href: "/components", title: "Introduction", icon: House },
  { href: "/components/installation", title: "Installation", icon: DownloadSimple },
  { href: "/components/mcp", title: "MCP and AI", icon: Sparkle, badge: "New" },
  { href: "/templates", title: "Templates", icon: Layout },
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

export function DocsNav({ groups, items, variant = "side" }: { groups: string[]; items: Item[]; variant?: "side" | "bar" }) {
  const path = usePathname();
  const reduce = useReducedMotion();
  const [group, setGroup] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return items.filter((i) => (!group || i.group === group) && (!k || i.title.toLowerCase().includes(k) || i.slug.includes(k)));
  }, [items, group, q]);

  if (variant === "bar") {
    const all: NavLink[] = [...getStarted, ...items.map((i) => ({ href: `/components/${i.slug}`, title: i.title, icon: docIcon[i.slug] }))];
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
        {l.badge && <span className="relative rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-primary">{l.badge}</span>}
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
  const visibleGroups = groups.filter((g) => shown.some((i) => i.group === g));

  return (
    <nav aria-label="Docs" className="pane grid gap-2.5 rounded-[28px] p-2.5">
      <Link
        href="/components#all"
        className="well flex items-center gap-2.5 rounded-[18px] px-3 py-2.5 text-sm font-semibold text-ink outline-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[var(--op-primary)] active:scale-[0.98]"
      >
        <SquaresFour className="size-[18px] text-primary" weight="duotone" />
        Browse all components
      </Link>

      <div role="group" aria-label="Filter by group" className="well grid grid-cols-5 gap-1 rounded-[18px] p-1">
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
                "relative grid h-9 place-items-center rounded-[14px] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[var(--op-primary)]",
                on ? "text-primary" : "text-faint hover:text-ink",
              )}
            >
              {on && (
                <motion.span
                  layoutId="docs-group"
                  aria-hidden
                  className="absolute inset-0 rounded-[14px] bg-surface shadow-[0_4px_12px_-8px_rgba(20,20,50,.4),inset_0_0_0_1px_var(--op-line)]"
                  transition={reduce ? { duration: 0 } : { duration: 0.4, ease }}
                />
              )}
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

      <div className="thin-scroll grid max-h-[calc(100dvh-320px)] content-start gap-4 overflow-y-auto pb-1">
        {!filtering && (
          <div className="grid gap-0.5">
            {heading("Get started")}
            {getStarted.map(row)}
          </div>
        )}
        <AnimatePresence initial={false}>
          {visibleGroups.map((g) => {
            const list = shown.filter((i) => i.group === g);
            return (
              <motion.div
                key={g}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.25, ease }}
                className="grid gap-0.5"
              >
                {heading(g, list.length)}
                {list.map((i) => row({ href: `/components/${i.slug}`, title: i.title, icon: docIcon[i.slug] }))}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {!visibleGroups.length && <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">No component matches “{q}”.</p>}
      </div>
    </nav>
  );
}
