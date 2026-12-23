"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type MarkTone = "success" | "error" | "warning" | "info" | "loading";

const CALM = [0.22, 1, 0.36, 1] as const;
/** Drawing speeds up and slows down like a hand, so the whole stroke can be seen. */
const DRAW = [0.65, 0, 0.35, 1] as const;

const tint: Record<MarkTone, string> = {
  success: "bg-mint text-[#14202a]",
  error: "bg-coral text-[#2a1414]",
  warning: "bg-lemon text-[#2a2414]",
  info: "bg-sky text-[#14202a]",
  loading: "bg-brand text-white",
};

/** The strokes of each icon, in the order a hand would draw them, on a 24 by 24 grid. */
const strokes: Record<Exclude<MarkTone, "loading">, string[]> = {
  success: ["M5.5 12.8 L10.2 17.3 L18.8 7.4"],
  error: ["M7 7 L17 17", "M17 7 L7 17"],
  warning: ["M12 5.5 V13", "M12 18 V18.01"],
  info: ["M12 6 V6.01", "M12 11 V18.5"],
};

/**
 * A result, drawn: the tinted dot settles into place, then the icon draws itself
 * stroke by stroke. Give it a new `key` to play it again.
 */
export function StatusMark({ tone, size = 26, delay = 0, className }: { tone: MarkTone; size?: number; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className={cn("inline-grid flex-none place-items-center rounded-full", tint[tone], className)}
      style={{ width: size, height: size }}
      initial={reduce ? false : { opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: CALM, delay }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        {tone === "loading" ? (
          <g className="origin-center animate-spin motion-reduce:animate-none">
            <circle cx="12" cy="12" r="8.5" opacity={0.3} />
            <path d="M12 3.5 A8.5 8.5 0 0 1 20.5 12" />
          </g>
        ) : (
          strokes[tone].map((d, i) => (
            <motion.path
              key={d}
              d={d}
              initial={reduce ? false : { pathLength: 0, pathSpacing: 2, opacity: 0 }}
              animate={{ pathLength: 1, pathSpacing: 2, opacity: 1 }}
              transition={{
                pathLength: { duration: 0.55, ease: DRAW, delay: delay + 0.2 + i * 0.16 },
                opacity: { duration: 0.01, delay: delay + 0.2 + i * 0.16 },
              }}
            />
          ))
        )}
      </svg>
    </motion.span>
  );
}
