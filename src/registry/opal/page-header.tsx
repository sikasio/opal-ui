"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const CALM = [0.22, 1, 0.36, 1] as const;

/** A page title that rises in, with an optional eyebrow, description and actions. */
export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const rise = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.7, ease: CALM, delay },
  });
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="grid max-w-2xl gap-1.5">
        {eyebrow && <motion.p {...rise(0)} className="text-sm text-muted-foreground">{eyebrow}</motion.p>}
        <motion.h1 {...rise(0.05)} className="text-4xl font-semibold tracking-[-0.015em]">{title}</motion.h1>
        {description && <motion.p {...rise(0.12)} className="text-muted-foreground text-pretty">{description}</motion.p>}
      </div>
      {actions && <motion.div {...rise(0.18)} className="flex flex-wrap items-center gap-2">{actions}</motion.div>}
    </header>
  );
}
