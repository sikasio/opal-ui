"use client";

import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowUp, Info } from "@phosphor-icons/react";
import { CountUp } from "./count-up";
import { cn } from "@/lib/utils";

const EXPO = [0.16, 1, 0.3, 1] as const;
const CALM = [0.22, 1, 0.36, 1] as const;
const IN_OUT = [0.65, 0, 0.35, 1] as const;
const fillY = (v: number, max: number) => (1 - Math.min(1, v / Math.max(max, 1e-9))) * 100;

// Literal class names so Tailwind generates them.
const TONE = { sky: "tile-sky", mint: "tile-mint", lemon: "tile-lemon", coral: "tile-coral" } as const;

export type KpiTone = keyof typeof TONE;

/** Change against the previous period: green up, red down. `points` shows percentage points. */
export function KpiDelta({ value, points = false }: { value: number; points?: boolean }) {
  const down = value < 0;
  const txt = `${Math.abs(value * 100).toFixed(1)}${points ? " pt" : "%"}`;
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-0.5 rounded-full pe-[7px] ps-[5px] text-[11px] font-bold",
        down ? "bg-danger-soft text-danger" : "bg-success-soft text-success",
      )}
    >
      <ArrowUp weight="bold" className={cn("size-3", down && "rotate-180")} />
      <span dir="ltr">{txt}</span>
    </span>
  );
}

/**
 * A coloured KPI card: label, counting value, change, a small chart and a footer link.
 * Put any mini chart (MiniBars, Sparkline, MiniRing, Equaliser) in `chart`.
 */
export function KpiTile({
  tone = "sky",
  label,
  hint,
  value,
  format,
  delta,
  deltaPoints,
  note,
  chart,
  footer,
  index = 0,
  className,
}: {
  tone?: KpiTone;
  label: string;
  hint?: string;
  value: number;
  format?: (n: number) => string;
  delta?: number;
  deltaPoints?: boolean;
  note?: string;
  chart?: ReactNode;
  footer?: ReactNode;
  /** Position in a row, staggers the entrance. */
  index?: number;
  className?: string;
}) {
  return (
    <motion.article
      className={cn("tile grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5", TONE[tone], className)}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: CALM, delay: 0.1 + index * 0.08 }}
      whileHover={{ y: -3, transition: { duration: 0.45, ease: CALM } }}
    >
      <h3 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-muted-foreground">
        {label}
        {hint && (
          <span className="inline-grid place-items-center rounded-full text-faint" tabIndex={0} role="note" aria-label={hint} title={hint}>
            <Info className="size-3.5" />
          </span>
        )}
      </h3>
      <div className="flex items-end justify-between gap-3">
        <div className="grid min-w-0 gap-2">
          <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.01em] max-sm:text-[22px]">
            <CountUp value={value} format={format} duration={1.3} delay={0.3} />
          </p>
          {(delta !== undefined || note) && (
            <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-faint">
              {delta !== undefined && <KpiDelta value={delta} points={deltaPoints} />}
              {note && <span className="max-sm:hidden">{note}</span>}
            </p>
          )}
        </div>
        {chart && (
          <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">
            {chart}
          </div>
        )}
      </div>
      {footer && (
        <div className="border-t border-dashed border-line-2 pt-2.5 text-[12.5px] font-semibold text-muted-foreground">{footer}</div>
      )}
    </motion.article>
  );
}

/** Three or four rising bars; the last one is highlighted. */
export function MiniBars({ values, delay = 0.3 }: { values: number[]; delay?: number }) {
  const max = Math.max(...values);
  return (
    <span className="flex h-[42px] items-stretch gap-[5px]" dir="ltr">
      {values.map((v, i) => (
        <span key={i} className="well relative w-[13px] overflow-hidden rounded-[5px]">
          <motion.span
            className="absolute inset-0 rounded-[5px]"
            style={{ background: i === values.length - 1 ? "var(--op-primary)" : "var(--op-c2)" }}
            initial={{ y: "100%" }}
            animate={{ y: `${fillY(v * 0.92, max)}%` }}
            transition={{ duration: 1, ease: EXPO, delay: delay + i * 0.08 }}
          />
        </span>
      ))}
    </span>
  );
}

/** A small line chart that draws itself. */
export function Sparkline({ values, delay = 0.3 }: { values: number[]; delay?: number }) {
  const id = useId().replace(/:/g, "");
  const lo = Math.min(...values) * 0.9;
  const hi = Math.max(...values);
  const xy = values.map((v, i) => [4 + i * (76 / Math.max(values.length - 1, 1)), 34 - ((v - lo) / Math.max(hi - lo, 1e-9)) * 28] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const end = xy[xy.length - 1];
  return (
    <svg viewBox="0 0 84 40" className="h-10 w-[84px] overflow-visible">
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--op-c1)", stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: "var(--op-c1)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <motion.path d={`${line} L80 40 L4 40 Z`} fill={`url(#${id}g)`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: delay + 0.6 }} />
      <motion.path d={line} fill="none" stroke="var(--op-c1)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: IN_OUT, delay }} />
      <motion.circle cx={end[0]} cy={end[1]} r={3.2} fill="var(--op-surface)" stroke="var(--op-c1)" strokeWidth={2.2} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, ease: CALM, delay: delay + 1.15 }} />
    </svg>
  );
}

/** A ring that fills to `share` (0 to 1) with the percentage inside. */
export function MiniRing({ share, delay = 0.3 }: { share: number; delay?: number }) {
  return (
    <span className="relative size-[46px]">
      <svg viewBox="0 0 44 44" className="size-full -rotate-90">
        <circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--op-well)" />
        <motion.circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--op-c3)" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: share }} transition={{ duration: 1.4, ease: IN_OUT, delay }} />
      </svg>
      <b className="absolute inset-0 grid place-items-center text-[11px] font-semibold">
        <CountUp value={share * 100} format={(n) => `${Math.round(n)}%`} duration={1.4} delay={delay} />
      </b>
    </span>
  );
}

/** Many thin bars (values 0 to 1), like a level meter. */
export function Equaliser({ values, delay = 0.3 }: { values: number[]; delay?: number }) {
  return (
    <span className="flex h-[42px] items-stretch gap-[3px]" dir="ltr">
      {values.map((v, i) => (
        <span key={i} className="well relative w-[5px] overflow-hidden rounded-[3px]">
          <motion.span
            className="absolute inset-0 rounded-[3px]"
            style={{ background: i === values.length - 1 ? "var(--op-primary)" : "var(--op-c2)" }}
            initial={{ y: "100%" }}
            animate={{ y: `${fillY(v, 1)}%` }}
            transition={{ duration: 0.9, ease: EXPO, delay: delay + i * 0.04 }}
          />
        </span>
      ))}
    </span>
  );
}
