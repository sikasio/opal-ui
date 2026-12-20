"use client";

import type { ReactNode } from "react";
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
 * Equal width tabs in a well; the highlight slides between them.
 * Arrow keys move the selection and follow the reading direction.
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  segments,
  label,
  size = "md",
  dir = "ltr",
}: {
  value: T;
  onChange: (v: T) => void;
  segments: Segment<T>[];
  /** Accessible name of the tab list. */
  label: string;
  size?: "sm" | "md";
  dir?: "ltr" | "rtl";
}) {
  const sign = dir === "rtl" ? -1 : 1;
  const i = Math.max(0, segments.findIndex((s) => s.value === value));
  return (
    <div className="noscroll -m-1.5 max-w-full overflow-x-auto p-1.5">
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={(e) => {
          const fwd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
          const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
          if (e.key !== fwd && e.key !== back) return;
          e.preventDefault();
          const n = (i + (e.key === fwd ? 1 : segments.length - 1)) % segments.length;
          onChange(segments[n].value);
          e.currentTarget.querySelectorAll("button")[n]?.focus();
        }}
        className="well relative inline-grid min-w-max auto-cols-fr grid-flow-col rounded-full p-[3px]"
      >
        <span className="pointer-events-none absolute inset-y-[3px] start-[3px]" style={{ width: `calc((100% - 6px) / ${segments.length})` }} aria-hidden="true">
          <motion.span
            className="block h-full rounded-full bg-glass-3 shadow-[0_2px_8px_rgba(20,40,56,.1)] dark:bg-white/15"
            initial={false}
            animate={{ x: `${i * 100 * sign}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          />
        </span>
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
                "relative z-[1] inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--op-primary)]",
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
