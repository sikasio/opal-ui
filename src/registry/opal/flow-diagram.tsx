"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Flow diagram: nodes joined by rounded elbow lines, with a soft pulse that
 * travels along each active line. Positions are in the diagram's own units
 * (width by height) and scale with the container.
 */

export interface FlowNode {
  id: string;
  x: number;
  y: number;
  label: ReactNode;
  sublabel?: ReactNode;
  icon?: ReactNode;
  /** Any CSS colour. Tints the icon chip and the lines leaving this node. */
  tone?: string;
  /** pill (default), hub (round icon in the middle), or card (a small document). */
  kind?: "pill" | "hub" | "card";
  /** Shown at the end of a pill, such as a live count. */
  meta?: ReactNode;
  /** A small tag on a card, such as "PDF". */
  badge?: ReactNode;
  /** Text colour on the tone (icon chip, count, badge). Default a dark shade of the tone, or a light one when the tone is dark. */
  ink?: string;
}

export interface FlowEdge {
  from: string;
  to: string;
  /** Defaults to the tone of the node it leaves. */
  tone?: string;
  /** A pulse travels along active lines. Default true. */
  active?: boolean;
  /** Send the pulse from `to` back to `from`. */
  reverse?: boolean;
  /** Which way the line leaves: along x or along y. Picked from the layout when left out. */
  axis?: "x" | "y";
}

export type HubStyle = "minimal" | "ring" | "glow" | "soft";

export interface FlowDiagramProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
  /** Size of the coordinate space. The diagram scales to fit its container. */
  width?: number;
  height?: number;
  className?: string;
  /** Show travelling pulses at all. Default true. */
  pulse?: boolean;
  /** Seconds for one pulse to travel a line. Lower is faster. Default 2.6. */
  pulseDuration?: number;
  /** Length of a pulse, as a percent of its line (4 to 40). Default 12. */
  pulseLength?: number;
  /** Soft glow around pulses. Default true. */
  pulseGlow?: boolean;
  /** Seconds between one line's pulse and the next. Default 0.35. */
  pulseStagger?: number;
  lineStyle?: "solid" | "dashed";
  /** Stroke width of the lines. Default 1.5. */
  lineWidth?: number;
  /** Corner radius of the elbows. 0 gives sharp corners. Default 14. */
  radius?: number;
  /** Lines draw in and nodes rise in on mount. Default true. */
  animateIn?: boolean;
  /** Look of hub nodes. minimal (default): a plain circle; ring: a thin outer ring; glow: a soft breathing halo; soft: a tinted disc with no stroke. */
  hubStyle?: HubStyle;
  /** Makes nodes clickable. */
  onNodeClick?: (node: FlowNode) => void;
  /** rtl mirrors the layout so the flow reads right to left, and sets the text direction. Default ltr. */
  dir?: "ltr" | "rtl";
}

const SETTLE = [0.22, 1, 0.36, 1] as const;

function elbow(x1: number, y1: number, x2: number, y2: number, axis: "x" | "y", radius: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (axis === "x") {
    if (Math.abs(dy) < 0.5) return `M ${x1} ${y1} H ${x2}`;
    const mx = x1 + dx / 2;
    const r = Math.min(radius, Math.abs(dy) / 2, Math.abs(dx) / 2);
    const sx = Math.sign(dx) || 1;
    const sy = Math.sign(dy);
    return `M ${x1} ${y1} H ${mx - sx * r} Q ${mx} ${y1} ${mx} ${y1 + sy * r} V ${y2 - sy * r} Q ${mx} ${y2} ${mx + sx * r} ${y2} H ${x2}`;
  }
  if (Math.abs(dx) < 0.5) return `M ${x1} ${y1} V ${y2}`;
  const my = y1 + dy / 2;
  const r = Math.min(radius, Math.abs(dx) / 2, Math.abs(dy) / 2);
  const sy = Math.sign(dy) || 1;
  const sx = Math.sign(dx);
  return `M ${x1} ${y1} V ${my - sy * r} Q ${x1} ${my} ${x1 + sx * r} ${my} H ${x2 - sx * r} Q ${x2} ${my} ${x2} ${my + sy * r} V ${y2}`;
}

/** Palette tones are soft tile colours: chips sit on the tone with a shade of it, lines use a deeper mix. */
const inkOn = (tone: string) => `oklch(from ${tone} calc(0.34 + 0.6 * clamp(0, (0.6 - l) * 1000, 1)) min(c * 1.4, 0.11) h / 1)`;
const deep = (tone: string) => `color-mix(in oklab, ${tone} 75%, var(--op-text))`;
const tint = (tone: string, pct: number) => `color-mix(in oklab, ${tone} ${pct}%, transparent)`;

function Hub({ node, style, reduce }: { node: FlowNode; style: HubStyle; reduce: boolean }) {
  const tone = node.tone ?? "var(--op-primary)";
  const soft = style === "soft";
  return (
    <span
      className={cn(
        "relative grid size-[52px] place-items-center rounded-full",
        soft ? "" : "border border-line bg-surface shadow-[var(--op-shadow)]",
      )}
      style={{ color: deep(tone), background: soft ? tint(tone, 28) : undefined }}
    >
      {style === "ring" && <span className="absolute inset-[-7px] rounded-full border opacity-35" style={{ borderColor: deep(tone) }} aria-hidden />}
      {style === "glow" && (
        <motion.span
          className="absolute inset-[-10px] -z-10 rounded-full blur-md"
          style={{ background: tint(tone, 55) }}
          animate={reduce ? undefined : { opacity: [0.35, 0.8, 0.35], scale: [0.92, 1.06, 0.92] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
          aria-hidden
        />
      )}
      {node.icon}
      <span className="sr-only">{node.label}</span>
    </span>
  );
}

function NodeBody({ node, hubStyle, reduce }: { node: FlowNode; hubStyle: HubStyle; reduce: boolean }) {
  const tone = node.tone ?? "var(--op-primary)";
  if (node.kind === "hub") return <Hub node={node} style={hubStyle} reduce={reduce} />;
  if (node.kind === "card") {
    return (
      <span className="relative grid w-[124px] gap-2 rounded-2xl border border-line bg-surface p-3 text-start shadow-[var(--op-shadow)]">
        <span className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide">
          {node.icon && <span style={{ color: deep(tone) }}>{node.icon}</span>}
          {node.label}
        </span>
        <span className="grid gap-1.5" aria-hidden>
          <span className="h-1.5 w-full rounded-full bg-line" />
          <span className="h-1.5 w-4/5 rounded-full bg-line" />
          <span className="h-1.5 w-3/5 rounded-full bg-line" />
        </span>
        {node.sublabel && <span className="text-[11px] text-faint">{node.sublabel}</span>}
        {node.badge && (
          <span className="absolute -bottom-2 -end-2 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold" style={{ background: tone, color: node.ink ?? inkOn(tone) }}>
            {node.badge}
          </span>
        )}
      </span>
    );
  }
  return (
    <span className="flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface ps-1.5 pe-3.5 text-start shadow-[var(--op-shadow)]">
      {node.icon && (
        <span className="grid size-7 place-items-center rounded-full" style={{ background: tone, color: node.ink ?? inkOn(tone) }}>
          {node.icon}
        </span>
      )}
      <span className="grid leading-tight">
        <span className="text-[13px] font-semibold">{node.label}</span>
        {node.sublabel && <span className="text-[11px] text-faint">{node.sublabel}</span>}
      </span>
      {node.meta != null && (
        <span className="ms-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold tabular-nums" style={{ background: tone, color: node.ink ?? inkOn(tone) }}>
          {node.meta}
        </span>
      )}
    </span>
  );
}

export function FlowDiagram({
  nodes,
  edges,
  width = 640,
  height = 320,
  className,
  pulse = true,
  pulseDuration = 2.6,
  pulseLength = 12,
  pulseGlow = true,
  pulseStagger = 0.35,
  lineStyle = "solid",
  lineWidth = 1.5,
  radius = 14,
  animateIn = true,
  hubStyle = "minimal",
  onNodeClick,
  dir = "ltr",
}: FlowDiagramProps) {
  const reduce = useReducedMotion() ?? false;
  const enter = animateIn && !reduce;
  // In rtl the layout is mirrored, so a flow drawn left to right reads right to left.
  const placed = dir === "rtl" ? nodes.map((n) => ({ ...n, x: width - n.x })) : nodes;
  const byId = new Map(placed.map((n) => [n.id, n]));
  const len = Math.min(40, Math.max(4, pulseLength));
  const start = enter ? 1.2 : 0.1;

  return (
    <div
      className={cn("relative w-full", className)}
      style={{ maxWidth: width, aspectRatio: `${width} / ${height}` } as CSSProperties}
      dir="ltr"
    >
      <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
        {edges.map((e, i) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          const axis = e.axis ?? (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y) ? "x" : "y");
          const d = elbow(a.x, a.y, b.x, b.y, axis, radius);
          const tone = deep(e.tone ?? a.tone ?? "var(--op-primary)");
          // The gap is longer than the line, so only one pulse is on a line at a time.
          const from = e.reverse ? -100 : len;
          const to = e.reverse ? len : -100;
          const begin = `${start + i * pulseStagger}s`;
          return (
            <g key={`${e.from}-${e.to}`}>
              <motion.path
                key={lineStyle}
                d={d}
                fill="none"
                stroke="var(--op-line)"
                strokeWidth={lineWidth}
                strokeLinecap="round"
                strokeDasharray={lineStyle === "dashed" ? "4 6" : undefined}
                initial={enter && lineStyle === "solid" ? { pathLength: 0, opacity: 0 } : enter ? { opacity: 0 } : false}
                animate={lineStyle === "solid" ? { pathLength: 1, opacity: 1 } : { opacity: 1 }}
                transition={{ duration: 1.1, delay: 0.15 + i * 0.08, ease: SETTLE }}
              />
              {pulse && e.active !== false && !reduce && (
                <path
                  key={`${pulseDuration}-${len}-${e.reverse ? 1 : 0}`}
                  d={d}
                  fill="none"
                  stroke={tone}
                  strokeWidth={lineWidth + 0.5}
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${len} ${100 + len}`}
                  strokeDashoffset={from}
                  opacity={0}
                  style={pulseGlow ? { filter: `drop-shadow(0 0 4px ${tone})` } : undefined}
                >
                  <animate attributeName="stroke-dashoffset" from={from} to={to} dur={`${pulseDuration}s`} begin={begin} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;1" dur="0.01s" begin={begin} fill="freeze" />
                </path>
              )}
            </g>
          );
        })}
      </svg>

      {placed.map((n, i) => {
        const body = <NodeBody node={n} hubStyle={hubStyle} reduce={reduce} />;
        return (
          <motion.div
            key={n.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(n.x / width) * 100}%`, top: `${(n.y / height) * 100}%` }}
            dir={dir}
            initial={enter ? { opacity: 0, scale: 0.92, y: 8 } : false}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: i * 0.06, ease: SETTLE }}
          >
            {onNodeClick ? (
              <button
                type="button"
                onClick={() => onNodeClick(nodes.find((o) => o.id === n.id) ?? n)}
                className="block rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.98]"
              >
                {body}
              </button>
            ) : (
              body
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
