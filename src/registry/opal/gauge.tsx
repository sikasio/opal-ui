"use client";

import { useEffect, useId, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { ArrowUp } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const ARC = "M30 125 A90 90 0 0 1 210 125";
const TICKS = 24;
/** Rounded so the server and the browser print identical numbers. */
const r2 = (n: number) => Math.round(n * 100) / 100;
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const a = Math.PI - (i / (TICKS - 1)) * Math.PI;
  return { x1: r2(120 + 106 * Math.cos(a)), y1: r2(125 - 106 * Math.sin(a)), x2: r2(120 + 114 * Math.cos(a)), y2: r2(125 - 114 * Math.sin(a)) };
});

/** A half circle score from 0 to 100. The arc, knob, ticks and number all sweep up together. */
export function Gauge({ value, delta, label, caption }: { value: number; delta?: number; label: string; caption?: string }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const v = useMotionValue(reduce ? value : 0);
  useEffect(() => {
    if (reduce) return void v.set(value);
    const c = animate(v, value, { duration: 1.6, delay: 0.3, ease: [0.65, 0, 0.35, 1] });
    return () => c.stop();
  }, [value, reduce, v]);
  // Dash drawn by hand: motion's pathLength leaves a dot at the end of the arc with round caps.
  const dash = useTransform(v, (x) => (x < 0.5 ? "0 2" : `${x / 100} 2`));
  const kx = useTransform(v, (x) => 120 + 90 * Math.cos(Math.PI - (x / 100) * Math.PI));
  const ky = useTransform(v, (x) => 125 - 90 * Math.sin(Math.PI - (x / 100) * Math.PI));
  const txt = useTransform(v, (x) => String(Math.round(x)));
  const [lit, setLit] = useState(-1);
  useMotionValueEvent(v, "change", (x) => {
    const n = x > 0.5 ? Math.round((x / 100) * (TICKS - 1)) : -1;
    setLit((p) => (p === n ? p : n));
  });
  return (
    <div className="relative mx-auto w-full max-w-[290px]" dir="ltr">
      <svg viewBox="0 0 240 136" className="block h-auto w-full overflow-visible" role="img" aria-label={`${label}: ${value} of 100`}>
        <defs>
          <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: "var(--op-c2)" }} />
            <stop offset=".55" style={{ stopColor: "var(--op-c1)" }} />
            <stop offset="1" style={{ stopColor: "var(--op-c4)" }} />
          </linearGradient>
        </defs>
        {TICK_LINES.map((tk, i) => (
          <line key={i} {...tk} stroke="var(--op-primary)" strokeWidth={2} strokeLinecap="round" style={{ opacity: i <= lit ? 0.85 : 0.14, transition: "opacity .25s" }} />
        ))}
        <path d={ARC} fill="none" stroke="var(--op-well)" strokeWidth={16} strokeLinecap="round" />
        <motion.path d={ARC} pathLength={1} fill="none" stroke={`url(#${id}g)`} strokeWidth={16} strokeLinecap="round" style={{ strokeDasharray: dash }} />
        <motion.circle r={10} cx={kx} cy={ky} fill="var(--op-surface)" stroke="var(--op-primary)" strokeWidth={3} />
        <motion.circle r={4} cx={kx} cy={ky} fill="var(--op-primary)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5">
        <p className="flex items-center gap-1.5">
          <motion.b className="text-[34px] font-semibold leading-none tracking-[-0.035em]">{txt}</motion.b>
          {delta !== undefined && (
            <span className={cn("inline-flex h-5 items-center gap-0.5 rounded-full pe-[7px] ps-[5px] text-[11px] font-bold", delta < 0 ? "bg-danger-soft text-danger" : "bg-success-soft text-success")}>
              <ArrowUp weight="bold" className={cn("size-3", delta < 0 && "rotate-180")} />
              {Math.abs(delta)}
            </span>
          )}
        </p>
        {caption && <small dir="auto" className="text-xs text-faint">{caption}</small>}
      </div>
    </div>
  );
}
