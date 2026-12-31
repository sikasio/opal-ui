"use client";

import { useEffect, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

export const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
export const CALM: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** A figure that counts up to its value through a formatter. */
export function Count({
  value,
  format,
  duration = 1.2,
  delay = 0,
  className,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration, delay, ease: [0.33, 1, 0.68, 1] });
    return () => c.stop();
  }, [value, duration, delay, reduce, mv]);
  return <motion.span className={className}>{text}</motion.span>;
}

/** Page title whose letters rise out of a mask (whole words for Arabic, to keep joins). */
export function RiseTitle({ text, arabic }: { text: string; arabic: boolean }) {
  const words = text.split(" ");
  let n = 0;
  return (
    <h1
      aria-label={text}
      className="whitespace-nowrap text-[28px] font-semibold leading-[1.15] tracking-[-0.01em] lg:text-[clamp(28px,2.4vw,38px)]"
    >
      {words.map((w, wi) => (
        <span key={`${text}-${wi}`} aria-hidden="true">
          <span className="-mb-[.12em] inline-block overflow-hidden pb-[.12em] align-top">
            {(arabic ? [w] : [...w]).map((c, ci) => {
              const d = n++ * (arabic ? 0.06 : 0.02);
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, ease: EXPO, delay: d }}
                >
                  {c}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}

/** A card landing in reading order. */
export function Land({
  i = 0,
  className = "",
  children,
  label,
}: {
  i?: number;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  return (
    <motion.section
      aria-label={label}
      className={className}
      initial={{ opacity: 0, y: 26, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, ease: EXPO, delay: 0.05 + i * 0.07 }}
    >
      {children}
    </motion.section>
  );
}
