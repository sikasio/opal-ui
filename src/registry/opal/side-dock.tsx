"use client";

import { useId } from "react";

import type { Icon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface DockItem {
  value: string;
  label: string;
  icon: Icon;
  href?: string;
  badge?: number;
}

/**
 * The dark icon rail from the dashboard. A light circle slides to the active
 * item; labels show as tooltips. `orientation="horizontal"` turns it into a
 * bottom bar for phones.
 */
export function SideDock({
  items,
  value,
  onSelect,
  orientation = "vertical",
  label = "Main",
  className,
}: {
  items: DockItem[];
  value: string;
  onSelect?: (value: string) => void;
  orientation?: "vertical" | "horizontal";
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  // Unique per instance, so two of these on one page never share a highlight.
  const uid = useId();
  const vertical = orientation === "vertical";
  return (
    <nav
      aria-label={label}
      className={cn(
        "inline-flex gap-1 rounded-full bg-[var(--op-dock)] p-1.5 text-[var(--op-on-dock)] shadow-[0_20px_40px_-24px_rgba(10,10,30,.7)]",
        vertical ? "flex-col" : "flex-row",
        className,
      )}
    >
      {items.map(({ value: v, label: l, icon: I, href, badge }) => {
        const on = v === value;
        const inner = (
          <>
            {on && (
              <motion.span
                layoutId={`side-dock-active-${uid}`}
                aria-hidden
                className="absolute inset-0 rounded-full bg-white/14"
                transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
            <I className="relative size-[19px]" weight={on ? "fill" : "regular"} />
            {badge ? (
              <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--op-coral)] px-1 text-[10px] font-bold text-[#2a1418]">{badge}</span>
            ) : null}
            <span
              role="tooltip"
              className={cn(
                "pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-[var(--op-dock)] px-2.5 py-1 text-xs font-semibold opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100",
                vertical ? "start-[calc(100%+12px)] top-1/2 -translate-y-1/2" : "bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2",
              )}
            >
              {l}
            </span>
          </>
        );
        const cls = cn(
          "group relative grid size-11 place-items-center rounded-full transition-colors duration-300",
          on ? "text-white" : "text-[var(--op-on-dock)]/70 hover:bg-white/8 hover:text-white",
        );
        return href ? (
          <a key={v} href={href} aria-label={l} aria-current={on ? "page" : undefined} className={cls} onClick={() => onSelect?.(v)}>
            {inner}
          </a>
        ) : (
          <button key={v} type="button" aria-label={l} aria-current={on ? "page" : undefined} className={cls} onClick={() => onSelect?.(v)}>
            {inner}
          </button>
        );
      })}
    </nav>
  );
}
