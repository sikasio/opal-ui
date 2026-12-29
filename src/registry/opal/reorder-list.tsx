"use client";

import { useState, type ReactNode } from "react";
import { motion, Reorder, useDragControls, useReducedMotion } from "motion/react";
import { DotsSixVertical } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const CALM: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface ReorderRow {
  /** True while the row is held. */
  held: boolean;
  /** Place in the list, from 0. */
  index: number;
  /** Moves the row up (-1) or down (1), for your own buttons. */
  move: (step: 1 | -1) => void;
}

/**
 * A list people put in order. Hold the dots and the row lifts; the others glide
 * out of its way and it lands softly. Works with a mouse, a finger and the arrow
 * keys. You own the order: save it in `onReorder`.
 */
export function ReorderList<T extends { id: string }>({
  items,
  onReorder,
  children,
  label,
  handleLabel = (name) => `Reorder ${name}: drag, or press the up and down arrow keys`,
  movedLabel = (name, place, total) => `${name}, ${place} of ${total}`,
  disabled = false,
  className,
  rowClassName,
  dir,
}: {
  items: T[];
  onReorder: (items: T[]) => void;
  /** Draws one row. The handle is already there, at the start. */
  children: (item: T, row: ReorderRow) => ReactNode;
  /** The row's name, for screen readers. */
  label: (item: T) => string;
  handleLabel?: (name: string) => string;
  /** Read out after a move with the keys. */
  movedLabel?: (name: string, place: number, total: number) => string;
  disabled?: boolean;
  className?: string;
  rowClassName?: string;
  /** Reading direction. Follows the page when left out. */
  dir?: "ltr" | "rtl";
}) {
  const [said, setSaid] = useState("");
  const move = (from: number, step: 1 | -1) => {
    const to = from + step;
    if (disabled || !items[to]) return;
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    onReorder(next);
    setSaid(movedLabel(label(items[from]), to + 1, items.length));
  };
  return (
    <div dir={dir} className={className}>
      <Reorder.Group
        axis="y"
        values={items.map((x) => x.id)}
        onReorder={(ids: string[]) => onReorder(ids.flatMap((id) => items.filter((x) => x.id === id)))}
        className="grid gap-2"
      >
        {items.map((item, index) => (
          <Row key={item.id} id={item.id} disabled={disabled} className={rowClassName} handleLabel={handleLabel(label(item))} onMove={(step) => move(index, step)}>
            {(held) => children(item, { held, index, move: (step) => move(index, step) })}
          </Row>
        ))}
      </Reorder.Group>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  );
}

function Row({
  id,
  disabled,
  className,
  handleLabel,
  onMove,
  children,
}: {
  id: string;
  disabled: boolean;
  className?: string;
  handleLabel: string;
  onMove: (step: 1 | -1) => void;
  children: (held: boolean) => ReactNode;
}) {
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const [held, setHeld] = useState(false);
  return (
    <Reorder.Item
      value={id}
      // Only the place glides, so a row that grows never stretches its text.
      layout="position"
      dragListener={false}
      dragControls={drag}
      onDragStart={() => setHeld(true)}
      onDragEnd={() => setHeld(false)}
      transition={{ duration: reduce ? 0 : 0.45, ease: CALM }}
      className="relative"
    >
      <motion.div
        animate={{ scale: held && !reduce ? 1.025 : 1 }}
        transition={{ duration: 0.4, ease: CALM }}
        className={cn(
          "flex items-center gap-2 rounded-[18px] p-2 pe-3 transition-[background-color,box-shadow] duration-300",
          held ? "bg-float shadow-[0_26px_44px_-20px_rgba(10,20,30,.45),inset_0_0_0_1px_var(--op-line-2)]" : "bg-well",
          className,
        )}
      >
        <button
          type="button"
          disabled={disabled}
          aria-label={handleLabel}
          onPointerDown={(e) => drag.start(e)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            onMove(e.key === "ArrowUp" ? -1 : 1);
          }}
          className={cn(
            "grid h-11 w-8 flex-none touch-none select-none place-items-center rounded-full text-faint outline-none transition-colors hover:bg-glass-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--op-primary)] disabled:pointer-events-none disabled:opacity-25",
            held ? "cursor-grabbing text-ink" : "cursor-grab",
          )}
        >
          <DotsSixVertical className="size-5" weight="bold" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">{children(held)}</div>
      </motion.div>
    </Reorder.Item>
  );
}
