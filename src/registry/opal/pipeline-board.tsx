"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { CountUp } from "./count-up";
import { cn } from "@/lib/utils";

export interface PipelineColumn {
  id: string;
  title: string;
  /** Any CSS colour for the column's dot. */
  tone?: string;
}

export interface PipelineCard {
  id: string;
  column: string;
  title: string;
  subtitle?: string;
  value?: number;
  footer?: ReactNode;
}

/**
 * A deals pipeline as columns of cards. Drag a card to another stage; the
 * cards glide into place and each stage's count and total roll to the new numbers. You own the data:
 * update it in `onMove`.
 */
export function PipelineBoard({
  columns,
  cards,
  onMove,
  format = (n) => `$${n.toLocaleString()}`,
  empty = "Drop a deal here",
}: {
  columns: PipelineColumn[];
  cards: PipelineCard[];
  onMove: (cardId: string, columnId: string) => void;
  format?: (n: number) => string;
  /** Shown in a stage with no cards. */
  empty?: ReactNode;
}) {
  const reduce = useReducedMotion();
  // Unique per instance, so two of these on one page never share a highlight.
  const uid = useId();
  const [over, setOver] = useState<string | null>(null);
  return (
    <LayoutGroup>
      <div className="thin-scroll -mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
        {columns.map((col) => {
          const list = cards.filter((c) => c.column === col.id);
          const total = list.reduce((a, c) => a + (c.value ?? 0), 0);
          return (
            <section
              key={col.id}
              aria-label={col.title}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(col.id);
              }}
              onDragLeave={() => setOver((o) => (o === col.id ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain");
                if (id) onMove(id, col.id);
                setOver(null);
              }}
              className={cn(
                "grid w-[260px] flex-none content-start gap-2 rounded-[22px] bg-well p-2 transition-shadow duration-300",
                over === col.id && "shadow-[inset_0_0_0_2px_var(--op-primary)]",
              )}
            >
              <header className="flex items-center justify-between gap-2 px-2 pb-1 pt-1.5">
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <span className="size-2 rounded-full" style={{ background: col.tone ?? "var(--op-primary)" }} aria-hidden />
                  {col.title}
                  <span className="relative inline-grid min-w-5 overflow-hidden rounded-full bg-glass-3 px-1.5 text-center text-[11px] font-bold tabular-nums">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={list.length}
                        initial={reduce ? { opacity: 0 } : { y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { y: -10, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {list.length}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </span>
                <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                  <CountUp value={total} format={(n) => format(Math.round(n))} duration={0.6} />
                </span>
              </header>
              {list.map((card) => (
                <motion.div
                  key={card.id}
                  layoutId={reduce ? undefined : `pipeline-${uid}-${card.id}`}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <article
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", card.id)}
                    className="grid cursor-grab gap-1.5 rounded-[16px] bg-[var(--op-surface)] p-3 shadow-[0_8px_20px_-16px_rgba(29,27,46,.6),inset_0_0_0_1px_var(--op-line)] active:cursor-grabbing"
                  >
                    <p className="text-sm font-semibold">{card.title}</p>
                    {card.subtitle && <p className="text-xs text-muted-foreground">{card.subtitle}</p>}
                    {(card.value !== undefined || card.footer) && (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        {card.value !== undefined && <b className="text-sm tabular-nums">{format(card.value)}</b>}
                        {card.footer}
                      </div>
                    )}
                  </article>
                </motion.div>
              ))}
              {list.length === 0 && (
                <p className="rounded-[16px] border border-dashed border-line-2 px-3 py-6 text-center text-xs text-faint">{empty}</p>
              )}
            </section>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
