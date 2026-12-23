"use client";

import type { ElementType } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/** Scripts whose letters join: Arabic, Persian, Urdu and Syriac. Splitting them breaks the word. */
const JOINED = /[\u0600-\u074f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/;
const EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Text whose letters rise out of a mask one after another, like the
 * dashboard page titles. Arabic rises word by word, because its letters join.
 * Use `by="word"` for long sentences. Re-key it to replay.
 */
export function RiseText({
  text,
  as: Tag = "h1",
  by,
  delay = 0,
  className,
  letterClassName,
}: {
  text: string;
  as?: ElementType;
  /** Default letter, or word when the text is Arabic. */
  by?: "letter" | "word";
  delay?: number;
  className?: string;
  /** Classes for every letter (or word), e.g. a gradient fill. */
  letterClassName?: string;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const joined = JOINED.test(text);
  const whole = by === "word" || joined;
  const step = whole ? 0.06 : 0.02;
  let n = 0;
  return (
    <Tag aria-label={text} className={cn("text-balance", className)}>
      {words.map((w, wi) => (
        <span key={`${w}-${wi}`} aria-hidden="true">
          {/* Extra room above and below (taken back with negative margins) so tall letters and gradient text are never cut. Arabic has dots and tails far below the line, so it gets more. */}
          <span className={cn("inline-block overflow-hidden align-top", joined ? "-m-[.5em] p-[.5em]" : "-my-[.2em] py-[.2em]")}>
            {(whole ? [w] : [...w]).map((c, ci) => {
              const d = delay + n++ * step;
              return (
                <motion.span
                  key={ci}
                  className={cn("inline-block", joined ? "-my-[.4em] py-[.4em]" : "-my-[.1em] py-[.1em]", letterClassName)}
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
