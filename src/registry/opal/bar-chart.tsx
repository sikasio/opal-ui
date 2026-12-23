"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface BarPoint {
  /** Full label for the tooltip, e.g. "25 Nov". */
  label: string;
  /** Short label under the bar, e.g. "25". */
  short?: string;
  value: number;
  /** Extra rows for the tooltip, e.g. [{ label: "Completed", value: 21 }]. */
  details?: { label: string; value: number | string }[];
}

const EXPO = [0.16, 1, 0.3, 1] as const;
const CALM = [0.22, 1, 0.36, 1] as const;

/**
 * Pill shaped bars with a striped fill, an average line and a glowing lens on
 * the chosen bar. Hover, tap or use the arrow keys to move between bars: the
 * lens fills the new bar from the bottom up and the tooltip card follows. The last bar is chosen to start with.
 */
export function BarChart({
  points,
  valueLabel = "Value",
  avgLabel = (avg) => `avg ${avg.toFixed(1)}`,
  height = 238,
  dir = "ltr",
}: {
  points: BarPoint[];
  valueLabel?: string;
  avgLabel?: (avg: number) => string;
  height?: number;
  /** Which way time runs. Default ltr, on right to left pages too; rtl mirrors the chart. */
  dir?: "ltr" | "rtl";
}) {
  const reduce = useReducedMotion();
  const last = points.length - 1;
  const [pinned, setPinned] = useState(last);
  const [shown, setShown] = useState(last);
  // The first lens rises with its bar; after that it answers the pointer straight away.
  const [touched, setTouched] = useState(false);
  const show = (i: number) => {
    setTouched(true);
    setShown(i);
  };
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const values = points.map((p) => p.value);
  const top = Math.max(1, ...values) * 1.08;
  const nice = [1, 2, 2.5, 5, 10];
  const mag = 10 ** Math.floor(Math.log10(top / 4));
  const step = (nice.find((s) => s * mag * 4 >= top) ?? 10) * mag;
  const max = step * 4;
  const avg = values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
  const fillY = (v: number) => (1 - Math.min(1, v / max)) * 100;
  const cur = points[shown];
  const fwd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
  const t = (delay: number) => (reduce ? { duration: 0 } : { duration: 1.1, ease: EXPO, delay });

  const onKey = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = e.key === fwd ? i + 1 : e.key === back ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (n < 0 || n > last) return;
    e.preventDefault();
    setPinned(n);
    show(n);
    btns.current[n]?.focus();
  };

  if (!cur) return null;
  return (
    <div className="relative pb-7" dir={dir}>
      <div className="relative" style={{ height }}>
        <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="relative h-0 ps-10">
              <motion.i
                className="block border-t border-dashed border-line-2 ltr:origin-left rtl:origin-right"
                initial={{ scaleX: reduce ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={t(0.3 + i * 0.06)}
              />
              <span className="absolute -top-2 start-0 w-8 text-end text-[11px] text-faint">{+(max * (1 - i / 4)).toFixed(1)}</span>
            </div>
          ))}
        </div>
        <motion.div
          className="pointer-events-none absolute end-0 start-10 top-0 z-[2] h-0 border-t-[1.5px] border-dashed border-[var(--op-c4)]"
          initial={{ opacity: 0, top: reduce ? `${fillY(avg)}%` : "100%" }}
          animate={{ opacity: 1, top: `${fillY(avg)}%` }}
          transition={t(1)}
          aria-hidden="true"
        >
          <span className="absolute -top-[21px] end-0 rounded-md bg-[var(--op-bg)] bg-[linear-gradient(var(--op-sea-soft),var(--op-sea-soft))] px-[7px] py-px text-[11px] font-semibold text-info"><bdi>{avgLabel(avg)}</bdi></span>
        </motion.div>
        <div
          role="group"
          aria-label={valueLabel}
          className="absolute inset-y-0 end-0 start-10 grid"
          style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}
          onPointerLeave={(e) => e.pointerType === "mouse" && show(pinned)}
        >
          {points.map((p, i) => {
            const on = i === shown;
            return (
              <button
                key={`${p.label}-${i}`}
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                tabIndex={i === pinned ? 0 : -1}
                aria-label={`${p.label}: ${p.value}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}
                onFocus={() => show(i)}
                onClick={() => {
                  setPinned(i);
                  show(i);
                }}
                onKeyDown={onKey(i)}
                className="relative flex h-full justify-center rounded-[10px] focus-visible:outline-offset-[-2px]"
              >
                <span className="relative h-full w-[min(26px,66%)] overflow-hidden rounded-full">
                  <motion.span
                    className="hatch absolute inset-0 rounded-full"
                    initial={{ y: reduce ? `${fillY(p.value)}%` : "100%" }}
                    animate={{ y: `${fillY(p.value)}%` }}
                    transition={t(0.3 + i * 0.04)}
                  />
                  <AnimatePresence>
                    {on && (
                      <motion.span
                        className="lens absolute inset-x-0 bottom-0 rounded-full"
                        style={{ top: `${fillY(p.value)}%` }}
                        initial={reduce ? { opacity: 0 } : { y: "100%" }}
                        animate={reduce ? { opacity: 1 } : { y: "0%" }}
                        exit={reduce ? { opacity: 0 } : { y: "100%", transition: { duration: 0.45, ease: CALM } }}
                        transition={reduce ? { duration: 0.2 } : touched ? { duration: 0.65, ease: CALM } : t(0.3 + i * 0.04)}
                      >
                        <span className="absolute left-1/2 top-[7px] -ml-[5px] size-2.5 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,.3)]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className={cn("absolute -bottom-[25px] whitespace-nowrap text-[11px] transition-colors", on ? "font-semibold" : "text-faint", i % 2 === 1 && !on && "max-sm:opacity-0")}>
                  <bdi>{p.short ?? p.label}</bdi>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={shown}
          className="tip pointer-events-none absolute top-0 z-[3] min-w-[170px] rounded-xl px-3 py-2.5 text-xs"
          style={
            shown > last / 2
              ? { insetInlineEnd: `calc(${((last - shown) / points.length) * 100}% + 4px)` }
              : { insetInlineStart: `calc(40px + ${(shown / points.length) * 100}%)` }
          }
          initial={{ opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.35, ease: CALM }}
          aria-hidden="true"
        >
          {/* The tooltip reads in its own language, whichever way the chart runs. */}
          <div dir="auto">
            <p className="mb-[7px] font-semibold">{cur.label}</p>
            <dl className="grid gap-1">
              {[{ label: valueLabel, value: cur.value }, ...(cur.details ?? [])].map((r) => (
                <div key={r.label} className="flex justify-between gap-[18px]">
                  <dt className="opacity-70">{r.label}</dt>
                  <dd className="font-semibold tabular-nums">{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {cur.label}: {cur.value}
      </p>
    </div>
  );
}
