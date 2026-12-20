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
}

export interface FlowEdge {
  from: string;
  to: string;
  /** Defaults to the tone of the node it leaves. */
  tone?: string;
  /** A pulse travels along active lines. Default true. */
  active?: boolean;
  /** Which way the line leaves: along x or along y. Picked from the layout when left out. */
  axis?: "x" | "y";
}

const SETTLE = [0.22, 1, 0.36, 1] as const;

function elbow(x1: number, y1: number, x2: number, y2: number, axis: "x" | "y") {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (axis === "x") {
    if (Math.abs(dy) < 0.5) return `M ${x1} ${y1} H ${x2}`;
    const mx = x1 + dx / 2;
    const r = Math.min(14, Math.abs(dy) / 2, Math.abs(dx) / 2);
    const sx = Math.sign(dx) || 1;
    const sy = Math.sign(dy);
    return `M ${x1} ${y1} H ${mx - sx * r} Q ${mx} ${y1} ${mx} ${y1 + sy * r} V ${y2 - sy * r} Q ${mx} ${y2} ${mx + sx * r} ${y2} H ${x2}`;
  }
  if (Math.abs(dx) < 0.5) return `M ${x1} ${y1} V ${y2}`;
  const my = y1 + dy / 2;
  const r = Math.min(14, Math.abs(dx) / 2, Math.abs(dy) / 2);
  const sy = Math.sign(dy) || 1;
  const sx = Math.sign(dx);
  return `M ${x1} ${y1} V ${my - sy * r} Q ${x1} ${my} ${x1 + sx * r} ${my} H ${x2 - sx * r} Q ${x2} ${my} ${x2} ${my + sy * r} V ${y2}`;
}

/** Palette tones are soft tile colours: chips sit on the tone with dark ink, lines use a deeper mix. */
const INK = "#14202a";
const deep = (tone: string) => `color-mix(in oklab, ${tone} 75%, var(--op-text))`;

function NodeBody({ node }: { node: FlowNode }) {
  const tone = node.tone ?? "var(--op-primary)";
  if (node.kind === "hub") {
    return (
      <span className="relative grid size-[52px] place-items-center rounded-full border border-line bg-surface shadow-[var(--op-shadow)]" style={{ color: deep(tone) }}>
        <span className="absolute inset-[-6px] rounded-full border-2 opacity-60" style={{ borderColor: tone }} aria-hidden />
        {node.icon}
        <span className="sr-only">{node.label}</span>
      </span>
    );
  }
  if (node.kind === "card") {
    return (
      <span className="relative grid w-[124px] gap-2 rounded-2xl border border-line bg-surface p-3 shadow-[var(--op-shadow)]">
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
          <span className="absolute -bottom-2 -end-2 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold" style={{ background: tone, color: INK }}>
            {node.badge}
          </span>
        )}
      </span>
    );
  }
  return (
    <span className="flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface ps-1.5 pe-3.5 shadow-[var(--op-shadow)]">
      {node.icon && (
        <span className="grid size-7 place-items-center rounded-full" style={{ background: tone, color: INK }}>
          {node.icon}
        </span>
      )}
      <span className="grid leading-tight">
        <span className="text-[13px] font-semibold">{node.label}</span>
        {node.sublabel && <span className="text-[11px] text-faint">{node.sublabel}</span>}
      </span>
      {node.meta != null && (
        <span className="ms-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold tabular-nums" style={{ background: tone, color: INK }}>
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
  pulseSeconds = 2.6,
}: {
  nodes: FlowNode[];
  edges: FlowEdge[];
  width?: number;
  height?: number;
  className?: string;
  /** How long one pulse takes to travel a line. */
  pulseSeconds?: number;
}) {
  const reduce = useReducedMotion();
  const byId = new Map(nodes.map((n) => [n.id, n]));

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
          const d = elbow(a.x, a.y, b.x, b.y, axis);
          const tone = deep(e.tone ?? a.tone ?? "var(--op-primary)");
          return (
            <g key={`${e.from}-${e.to}`}>
              <motion.path
                d={d}
                fill="none"
                stroke="var(--op-line)"
                strokeWidth={1.5}
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.1, delay: 0.15 + i * 0.08, ease: SETTLE }}
              />
              {e.active !== false && !reduce && (
                <path
                  d={d}
                  fill="none"
                  stroke={tone}
                  strokeWidth={2}
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="12 88"
                  strokeDashoffset={0}
                  opacity={0}
                  style={{ filter: `drop-shadow(0 0 4px ${tone})` }}
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="12"
                    to="-88"
                    dur={`${pulseSeconds}s`}
                    begin={`${1.2 + i * 0.35}s`}
                    repeatCount="indefinite"
                    fill="freeze"
                  />
                  <animate attributeName="opacity" values="0;1" dur="0.01s" begin={`${1.2 + i * 0.35}s`} fill="freeze" />
                </path>
              )}
            </g>
          );
        })}
      </svg>

      {nodes.map((n, i) => (
        <motion.div
          key={n.id}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${(n.x / width) * 100}%`, top: `${(n.y / height) * 100}%` }}
          initial={reduce ? false : { opacity: 0, scale: 0.92, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: i * 0.06, ease: SETTLE }}
        >
          <NodeBody node={n} />
        </motion.div>
      ))}
    </div>
  );
}
