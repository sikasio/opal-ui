"use client";

import { useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface AreaSeries {
  name: string;
  values: number[];
  /** Any CSS colour; defaults to the palette's chart colours. */
  color?: string;
}

const W = 600;
const H = 220;
const PAD = { top: 16, bottom: 28, left: 8, right: 8 };

/** Smooth curve through the points (Catmull-Rom turned into cubic Béziers). */
function smooth(pts: [number, number][]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/**
 * A soft area chart for one or two series over time. It draws in from the first point,
 * and hovering shows a guide line with every series' value for that point.
 */
export function AreaChart({
  labels,
  series,
  format = (n) => n.toLocaleString(),
  height = 240,
  dir = "ltr",
}: {
  labels: string[];
  series: AreaSeries[];
  format?: (n: number) => string;
  height?: number;
  /** Which way time runs. Default ltr, on right to left pages too; rtl mirrors the chart. */
  dir?: "ltr" | "rtl";
}) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const max = Math.max(1, ...series.flatMap((s) => s.values)) * 1.1;
  const rtl = dir === "rtl";
  const x = (i: number) => PAD.left + ((rtl ? n - 1 - i : i) / Math.max(1, n - 1)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const colors = ["var(--op-c1)", "var(--op-c3)", "var(--op-c4)"];
  const step = Math.ceil(n / 7);

  const onMove = (e: React.PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const rel = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((rel - PAD.left) / (W - PAD.left - PAD.right)) * (n - 1));
    const at = Math.max(0, Math.min(n - 1, i));
    setHover(rtl ? n - 1 - at : at);
  };

  return (
    <div ref={box} className="relative w-full" style={{ height }} onPointerMove={onMove} onPointerLeave={() => setHover(null)} dir={dir}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" role="img" aria-label={series.map((s) => s.name).join(", ")}>
        <defs>
          {series.map((s, si) => (
            <linearGradient key={si} id={`${id}f${si}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" style={{ stopColor: s.color ?? colors[si], stopOpacity: 0.35 }} />
              <stop offset="1" style={{ stopColor: s.color ?? colors[si], stopOpacity: 0 }} />
            </linearGradient>
          ))}
          <clipPath id={`${id}reveal`}>
            <motion.rect y="0" height={H} initial={{ width: reduce ? W : 0, attrX: rtl && !reduce ? W : 0 }} animate={{ width: W, attrX: 0 }} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }} />
          </clipPath>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={PAD.left} x2={W - PAD.right} y1={PAD.top + g * (H - PAD.top - PAD.bottom)} y2={PAD.top + g * (H - PAD.top - PAD.bottom)} stroke="var(--op-line)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
        ))}
        <g clipPath={`url(#${id}reveal)`}>
          {series.map((s, si) => {
            const pts = s.values.map((v, i) => [x(i), y(v)] as [number, number]);
            const line = smooth(pts);
            return (
              <g key={si}>
                <path d={`${line} L${x(n - 1)},${H - PAD.bottom} L${x(0)},${H - PAD.bottom} Z`} fill={`url(#${id}f${si})`} />
                <path d={line} fill="none" stroke={s.color ?? colors[si]} strokeWidth={2.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </g>
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--op-text)" strokeOpacity={0.25} vectorEffect="non-scaling-stroke" />}
      </svg>
      {hover !== null &&
        series.map((s, si) => (
          <span
            key={si}
            aria-hidden
            className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--op-surface)]"
            style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(s.values[hover] ?? 0) / H) * 100}%`, background: s.color ?? colors[si] }}
          />
        ))}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between px-1 text-[11px] text-faint">
        {labels.map((l, i) => (i % step === 0 || i === n - 1 ? <span key={i} dir="auto">{l}</span> : null))}
      </div>
      {hover !== null && (
        <div
          dir="auto"
          className="float pointer-events-none absolute top-2 z-10 grid min-w-32 gap-1 rounded-[14px] px-3 py-2 text-xs"
          style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${x(hover) > W / 2 ? "calc(-100% - 12px)" : "12px"})` }}
        >
          <b className="font-semibold">{labels[hover]}</b>
          {series.map((s, si) => (
            <span key={si} className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <i className="size-2 rounded-full" style={{ background: s.color ?? colors[si] }} />
                {s.name}
              </span>
              <b className="tabular-nums">{format(s.values[hover] ?? 0)}</b>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
