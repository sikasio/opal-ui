"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface Segment<T extends string> {
  value: T;
  label: string;
  /** A small icon or logo before the label, about 16px. */
  icon?: ReactNode;
  count?: number;
}

/**
 * Tabs in a well; the highlight slides to the size and place of the selected tab.
 * Arrow keys move the selection and follow the reading direction.
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  segments,
  label,
  size = "md",
  dir,
}: {
  value: T;
  onChange: (v: T) => void;
  segments: Segment<T>[];
  /** Accessible name of the tab list. */
  label: string;
  size?: "sm" | "md";
  /** Reading direction. Follows the page when left out. */
  dir?: "ltr" | "rtl";
}) {
  const i = Math.max(0, segments.findIndex((s) => s.value === value));
  const list = useRef<HTMLDivElement>(null);
  // The highlight follows the real size and place of the selected tab, so long labels never push it off centre.
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const b = el.querySelectorAll<HTMLButtonElement>("button[role=tab]")[i];
      if (b) setPill({ x: b.offsetLeft, w: b.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [i, segments.length, dir]);
  return (
    <div className="noscroll max-w-full overflow-x-auto rounded-full">
      <div
        ref={list}
        dir={dir}
        role="tablist"
        aria-label={label}
        onKeyDown={(e) => {
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          const fwd = rtl ? "ArrowLeft" : "ArrowRight";
          const back = rtl ? "ArrowRight" : "ArrowLeft";
          if (e.key !== fwd && e.key !== back) return;
          e.preventDefault();
          const n = (i + (e.key === fwd ? 1 : segments.length - 1)) % segments.length;
          onChange(segments[n].value);
          e.currentTarget.querySelectorAll("button")[n]?.focus();
        }}
        className="well relative inline-flex min-w-max rounded-full p-[3px]"
      >
        {pill && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-[3px] left-0 rounded-full bg-glass-3 shadow-[0_2px_8px_rgba(20,40,56,.1)] dark:bg-white/15"
            initial={false}
            animate={{ x: pill.x, width: pill.w }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
        {segments.map((s) => {
          const on = s.value === value;
          return (
            <button
              key={s.value}
              type="button"
              role="tab"
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(s.value)}
              className={cn(
                "relative z-[1] inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--op-primary)]",
                size === "sm" ? "h-7 px-[11px] text-xs" : "h-8 px-3.5 text-[12.5px]",
                on ? "text-ink" : "text-muted-foreground hover:text-ink",
              )}
            >
              {s.icon && <span className="grid size-4 flex-none place-items-center [&>svg]:size-4" aria-hidden="true">{s.icon}</span>}
              {s.label}
              {s.count !== undefined && (
                <span className={cn("min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold leading-[18px]", on ? "bg-brand-soft text-accent-foreground" : "well text-faint")}>
                  {s.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
