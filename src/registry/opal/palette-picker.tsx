"use client";

import { useId } from "react";

import { motion, useReducedMotion } from "motion/react";
import { Check } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export interface PaletteOption {
  id: string;
  label: string;
  /** Four swatch colours shown in the card. */
  colors: string[];
}

/**
 * Pick a colour palette from swatch cards. You apply the choice in
 * `onChange`, e.g. `document.documentElement.dataset.palette = id`.
 */
export function PalettePicker({
  options,
  value,
  onChange,
  label = "Palette",
}: {
  options: PaletteOption[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
}) {
  const reduce = useReducedMotion();
  // Unique per instance, so two of these on one page never share a highlight.
  const uid = useId();
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={cn(
              "relative grid gap-2 rounded-[18px] p-2.5 text-start transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.98]",
              on ? "bg-glass-3" : "bg-glass-2",
            )}
          >
            {on && (
              <motion.span
                layoutId={`palette-ring-${uid}`}
                aria-hidden
                className="absolute inset-0 rounded-[18px] shadow-[inset_0_0_0_2px_var(--op-text)]"
                transition={reduce ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
            <span className="grid h-10 grid-cols-4 overflow-hidden rounded-[10px]" aria-hidden>
              {o.colors.map((c, i) => (
                <i key={i} style={{ background: c }} />
              ))}
            </span>
            <span className="flex items-center justify-between px-0.5 text-sm font-semibold">
              {o.label}
              {on && <Check className="size-3.5" weight="bold" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
