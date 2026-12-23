"use client";

import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { ArrowRight, ArrowUp, ClipboardText, DownloadSimple, Info } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Count, CALM, EXPO, IN_OUT } from "@/components/admin/motion";
import { useI18n } from "@/lib/i18n/client";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import type { DailyPoint } from "@/lib/types";
import { BarChart } from "@/registry/opal/bar-chart";
import { cn } from "@/lib/utils";

const fillY = (v: number, max: number) => (1 - Math.min(1, v / Math.max(max, 1e-9))) * 100;

export function InfoDot({ text }: { text: string }) {
  return (
    <span className="inline-grid place-items-center rounded-full text-faint" tabIndex={0} role="note" aria-label={text} title={text}>
      <Info className="size-3.5" />
    </span>
  );
}

export function Delta({ v, points = false }: { v: number; points?: boolean }) {
  const down = v < 0;
  const txt = points ? `${Math.abs(v * 100).toFixed(1)} pt` : `${Math.abs(v * 100).toFixed(1)}%`;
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

/* ------------------------------------------------------------------ tiles */
// Literal class names so Tailwind generates them.
const TILE_TONE = { sky: "tile-sky", mint: "tile-mint", lemon: "tile-lemon", coral: "tile-coral" } as const;
export function KpiTile({
  i,
  tone,
  label,
  tip,
  value,
  format,
  delta,
  deltaNote,
  points,
  more,
  href,
  children,
}: {
  i: number;
  tone: "sky" | "mint" | "lemon" | "coral";
  label: string;
  tip: string;
  value: number;
  format: (n: number) => string;
  delta?: number;
  deltaNote?: string;
  points?: boolean;
  more: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <motion.article
      className={cn("tile grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5", TILE_TONE[tone])}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: CALM, delay: 0.27 + i * 0.08 }}
      whileHover={{ y: -3, transition: { duration: 0.45, ease: CALM } }}
    >
      <h2 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-muted-foreground">
        {label} <InfoDot text={tip} />
      </h2>
      <div className="flex items-end justify-between gap-3">
        <div className="grid min-w-0 gap-2">
          <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
            <Count value={value} format={format} duration={1.3} delay={0.45} />
          </p>
          <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-faint">
            {delta !== undefined && <Delta v={delta} points={points} />}
            {deltaNote && <span className="max-sm:hidden">{deltaNote}</span>}
          </p>
        </div>
        <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">
          {children}
        </div>
      </div>
      <Link
        href={href}
        className="inline-flex w-full items-center gap-1.5 border-t border-dashed border-line-2 pt-2.5 text-start text-[12.5px] font-semibold text-muted-foreground underline decoration-line-2 underline-offset-[3px] hover:decoration-current max-sm:text-xs"
      >
        {more}
      </Link>
    </motion.article>
  );
}

export function MiniBars({ values, delay = 0.45 }: { values: number[]; delay?: number }) {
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

export function Spark({ values, delay = 0.45 }: { values: number[]; delay?: number }) {
  const id = useId().replace(/:/g, "");
  const lo = Math.min(...values) * 0.9;
  const hi = Math.max(...values);
  const xy = values.map(
    (v, i) => [4 + i * (76 / (values.length - 1)), 34 - ((v - lo) / Math.max(hi - lo, 1e-9)) * 28] as const,
  );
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

export function MiniRing({ share, delay = 0.45 }: { share: number; delay?: number }) {
  return (
    <span className="relative size-[46px]">
      <svg viewBox="0 0 44 44" className="size-full -rotate-90">
        <circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--op-well)" />
        <motion.circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--op-c3)" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: share }} transition={{ duration: 1.4, ease: IN_OUT, delay }} />
      </svg>
      <b className="absolute inset-0 grid place-items-center text-[11px] font-semibold">
        <Count value={share * 100} format={(n) => `${Math.round(n)}%`} duration={1.4} delay={delay} />
      </b>
    </span>
  );
}

export function Equaliser({ values, delay = 0.45 }: { values: number[]; delay?: number }) {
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

/* ------------------------------------------------------------------ gauge */
const TICKS = 31;
const GAUGE_ARC = "M30 125 A90 90 0 0 1 210 125";
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const a = Math.PI - (i / (TICKS - 1)) * Math.PI;
  const r1 = 104;
  const r2 = i % 5 === 0 ? 113 : 109;
  // Rounded so server and browser render identical attributes.
  const r = (n: number) => Math.round(n * 100) / 100;
  return {
    x1: r(120 + r1 * Math.cos(a)),
    y1: r(125 - r1 * Math.sin(a)),
    x2: r(120 + r2 * Math.cos(a)),
    y2: r(125 - r2 * Math.sin(a)),
  };
});

/** One tweened value drives the arc, the knob, the ticks and the figure. */
export function Gauge({ score, scoreD, label, of }: { score: number; scoreD: number; label: string; of: string }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const v = useMotionValue(reduce ? score : 0);
  useEffect(() => {
    if (reduce) {
      v.set(score);
      return;
    }
    const c = animate(v, score, { duration: 1.7, delay: 0.45, ease: IN_OUT });
    return () => c.stop();
  }, [score, reduce, v]);
  // Dash drawn by hand: pathLength leaves a dot at the end of the arc with round caps.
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
    <div className="relative mx-auto mt-0.5 w-full max-w-[290px]" dir="ltr">
      <svg viewBox="0 0 240 136" className="block h-auto w-full overflow-visible" role="img" aria-label={`${label}: ${score}/100`}>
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
        <path d={GAUGE_ARC} fill="none" stroke="var(--op-well)" strokeWidth={16} strokeLinecap="round" />
        <motion.path d={GAUGE_ARC} pathLength={1} fill="none" stroke={`url(#${id}g)`} strokeWidth={16} strokeLinecap="round" style={{ strokeDasharray: dash }} />
        <motion.circle r={10} cx={kx} cy={ky} fill="var(--op-surface)" stroke="var(--op-primary)" strokeWidth={3} />
        <motion.circle r={4} cx={kx} cy={ky} fill="var(--op-primary)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5">
        <p className="flex items-center gap-1.5">
          <motion.b className="text-[34px] font-semibold leading-none tracking-[-0.035em]">{txt}</motion.b>
          <span
            className={cn(
              "inline-flex h-5 items-center gap-0.5 rounded-full pe-[7px] ps-[5px] text-[11px] font-bold",
              scoreD < 0 ? "bg-danger-soft text-danger" : "bg-success-soft text-success",
            )}
          >
            <ArrowUp weight="bold" className={cn("size-3", scoreD < 0 && "rotate-180")} />
            {scoreD >= 0 ? "+" : "−"}
            {Math.abs(scoreD)}
          </span>
        </p>
        <small dir="auto" className="text-xs text-faint">{of}</small>
      </div>
    </div>
  );
}

export function ScoreCard({
  score,
  scoreD,
  weakNames,
}: {
  score: number;
  scoreD: number;
  weakNames: string[];
}) {
  const { t, locale } = useI18n();
  const o = t.overview;
  return (
    <motion.section
      aria-label={o.scoreTitle}
      className="ocean col-span-12 flex flex-col p-5 max-sm:p-4 xl:col-span-4"
      initial={{ opacity: 0, y: 26, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, ease: EXPO, delay: 0.12 }}
    >
      <header className="mb-3.5 flex min-h-8 items-center">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {o.scoreTitle} <InfoDot text={o.scoreTip} />
        </h2>
      </header>
      <Gauge score={score} scoreD={scoreD} label={o.scoreTitle} of={o.scoreOf} />
      <div className="mt-4 grid gap-1">
        <h3 className="text-sm font-semibold">{weakNames.length ? o.scoreWeak : o.scoreGood}</h3>
        {weakNames.length > 0 && <p className="text-[12.5px] text-muted-foreground">{o.scoreNote(weakNames.join(locale === "ar" ? "، " : ", "))}</p>}
      </div>
      <Link
        href="/providers"
        className="mt-auto inline-flex items-center gap-1.5 self-start pt-3.5 text-[12.5px] font-semibold underline decoration-line-2 underline-offset-[3px] hover:decoration-current"
      >
        {o.seeProviders} <ArrowRight className="size-3.5 rtl:-scale-x-100" />
      </Link>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ bar chart */
export function RequestsChart({ daily }: { daily: DailyPoint[] }) {
  const { t, locale } = useI18n();
  const o = t.overview;
  const total = daily.reduce((a, d) => a + d.requests, 0);
  return (
    <>
      <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {o.chartTitleBars} <InfoDot text={o.chartTip} />
        </h2>
        <span className="text-[12.5px] text-faint">{o.chartTotal(formatNumber(total, locale))}</span>
      </header>
      {/* Time runs left to right in Arabic too. */}
      <BarChart
        points={daily.map((d) => ({
          label: formatDate(d.date, locale),
          short: String(new Date(d.date).getDate()),
          value: d.requests,
          details: [
            { label: o.tipAccepted, value: d.accepted },
            { label: o.tipCompleted, value: d.completed },
          ],
        }))}
        valueLabel={o.tipRequests}
        avgLabel={(avg) => o.avg(avg.toFixed(1))}
      />
    </>
  );
}

/* ------------------------------------------------------------------ actions row */
export function OverviewActions({ daily }: { daily: DailyPoint[] }) {
  const { t } = useI18n();
  const o = t.overview;
  const doExport = () => {
    const file = "requests-14d.csv";
    const rows = [["date", "requests", "accepted", "completed"], ...daily.map((d) => [d.date.slice(0, 10), d.requests, d.accepted, d.completed])];
    try {
      const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = file;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      /* a sandboxed preview may block downloads */
    }
    toast.success(o.exported(file));
  };
  return (
    <motion.div
      className="flex flex-wrap items-center justify-between gap-2.5"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.15 }}
    >
      <p className="flex items-center gap-1.5 text-[12.5px] text-faint">{o.period}</p>
      <div className="flex gap-2 max-sm:w-full">
        <Link
          href="/orders?filter=open"
          className="inline-flex h-10 items-center justify-center gap-[7px] rounded-full bg-glass-2 px-4 text-[13.5px] font-semibold shadow-[inset_0_0_0_1px_var(--op-line-2)] transition-colors hover:bg-glass-3 max-sm:flex-1"
        >
          <ClipboardText className="size-4" />
          {o.openOrdersBtn}
        </Link>
        <button
          type="button"
          onClick={doExport}
          className="inline-flex h-10 items-center justify-center gap-[7px] rounded-full bg-pill px-4 text-[13.5px] font-semibold text-on-pill transition-colors hover:bg-[color-mix(in_srgb,var(--op-pill)_84%,var(--op-primary))] max-sm:flex-1"
        >
          <DownloadSimple className="size-4" />
          {o.exportBtn}
        </button>
      </div>
    </motion.div>
  );
}

/** Mint "live" pill for the page head. */
export function LivePill({ value, label }: { value: number; label: string }) {
  return (
    <div className="inline-flex h-[34px] items-center gap-[7px] rounded-full bg-mint pe-[13px] ps-3 text-[13.5px] font-semibold text-[#14202a] [[data-palette=mono]:not([data-theme=dark])_&]:shadow-[inset_0_0_0_1px_var(--op-line)] [[data-palette=mono][data-theme=dark]_&]:bg-glass-2 [[data-palette=mono][data-theme=dark]_&]:text-ink">
      <span className="ping relative size-[7px] rounded-full bg-current" aria-hidden="true" />
      <Count value={value} format={(n) => String(Math.round(n))} duration={0.9} />
      <span className="font-medium max-md:hidden">{label}</span>
    </div>
  );
}

export function formatPct(n: number, locale: "ar" | "en") {
  return formatPercent(n, locale);
}
