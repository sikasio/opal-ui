"use client";

import type { ElementType } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Text whose letters rise out of a mask one after another, like the
 * dashboard page titles. Use `by="word"` for scripts with joined letters
 * (Arabic) or long sentences. Re-key it to replay.
 */
export function RiseText({
  text,
  as: Tag = "h1",
  by = "letter",
  delay = 0,
  className,
  letterClassName,
}: {
  text: string;
  as?: ElementType;
  by?: "letter" | "word";
  delay?: number;
  className?: string;
  /** Classes for every letter (or word), e.g. a gradient fill. */
  letterClassName?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const step = by === "word" ? 0.06 : 0.02;
  let n = 0;
  return (
    <Tag aria-label={text} className={cn("text-balance", className)}>
      {words.map((w, wi) => (
        <span key={`${w}-${wi}`} aria-hidden="true">
          {/* Extra room above and below (taken back with negative margins) so tall letters and gradient text are never cut. */}
          <span className="-my-[.2em] inline-block overflow-hidden py-[.2em] align-top">
            {(by === "word" ? [w] : [...w]).map((c, ci) => {
              const d = delay + n++ * step;
              return (
                <motion.span
                  key={ci}
                  className={cn("-my-[.1em] inline-block py-[.1em]", letterClassName)}
                  initial={reduce ? { opacity: 0 } : { y: "130%" }}
                  animate={reduce ? { opacity: 1 } : { y: 0 }}
                  transition={{ duration: reduce ? 0.3 : 0.8, ease: EXPO, delay: reduce ? 0 : d }}
                >
                  {c}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
