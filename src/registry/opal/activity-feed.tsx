"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface ActivityItem {
  id: string;
  icon: ReactNode;
  /** Any CSS colour for the icon's dot; defaults to the brand tint. */
  tone?: string;
  title: ReactNode;
  meta?: ReactNode;
  time: string;
}

/** Icon colour for a tinted dot: a dark shade of the same hue, or a light one when the tone itself is dark. */
const inkOn = (tone: string) => `oklch(from ${tone} calc(0.34 + 0.6 * clamp(0, (0.6 - l) * 1000, 1)) min(c * 1.4, 0.11) h / 1)`;

/** A vertical timeline of recent events: calls, emails, deals moved, notes. */
export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  const reduce = useReducedMotion();
  return (
    <ol className="relative grid gap-5 before:absolute before:inset-y-2 before:start-[17px] before:w-px before:bg-[var(--op-line-2)]">
      {items.map((it, i) => (
        <motion.li
          key={it.id}
          className="relative flex gap-3"
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <span
            className="relative z-[1] grid size-9 flex-none place-items-center rounded-full text-ink ring-4 ring-[var(--op-bg)]"
            style={it.tone ? { background: it.tone, color: inkOn(it.tone) } : { background: "var(--op-primary-soft)" }}
          >
            {it.icon}
          </span>
          <div className="grid min-w-0 flex-1 gap-0.5 pt-1">
            <p className="text-sm">{it.title}</p>
            {it.meta && <p className="text-[12.5px] text-muted-foreground">{it.meta}</p>}
          </div>
          <time className="flex-none pt-1 text-xs text-faint">{it.time}</time>
        </motion.li>
      ))}
    </ol>
  );
}
