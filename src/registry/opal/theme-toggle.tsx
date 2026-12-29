"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Moon, Sun } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export type Theme = "light" | "dark";

/**
 * A wavy blob around (x, y) as a CSS polygon: radius `r`, waves of height `amp`,
 * turned by `phase`. Every frame uses the same point count so the browser can
 * blend between them.
 */
function wave(x: number, y: number, r: number, amp: number, phase: number, points = 48, waves = 6) {
  const pts: string[] = [];
  for (let i = 0; i < points; i++) {
    const t = (i / points) * Math.PI * 2;
    // Two sine waves together give a softer, less regular, liquid edge.
    const d = Math.max(0, r + amp * (Math.sin(waves * t + phase) * 0.7 + Math.sin(3 * t - phase * 1.3) * 0.3));
    pts.push(`${(x + d * Math.cos(t)).toFixed(1)}px ${(y + d * Math.sin(t)).toFixed(1)}px`);
  }
  return `polygon(${pts.join(",")})`;
}

/**
 * Keyframes for the wavy reveal. The radius grows evenly here and the browser
 * applies the easing, so a dozen frames are enough and it stays smooth.
 */
function waveFrames(x: number, y: number, cover: number, frames = 12) {
  const out: string[] = [];
  for (let f = 0; f <= frames; f++) {
    const p = f / frames;
    const r = (cover + 50) * p;
    const amp = Math.min(r * 0.12, 36) * (1 - p);
    out.push(wave(x, y, r, amp, p * Math.PI * 2));
  }
  return out;
}

export interface RevealPoint {
  x: number;
  y: number;
}

let latest: ViewTransition | null = null;

/**
 * Runs `apply` (your theme change) inside a view transition and reveals the new
 * look as a soft wave spreading out of `origin`: an element or a point on screen.
 * Falls back to a plain switch when the browser lacks view transitions or the user
 * prefers reduced motion.
 */
export async function revealTheme(origin: Element | RevealPoint | null, apply: () => void) {
  const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!origin || reduce || typeof document.startViewTransition !== "function") return apply();
  const root = document.documentElement;
  const vt = document.startViewTransition(() => {
    // Set together with the new colours, so the page is worked out once, not twice.
    root.dataset.themeSwitch = "";
    flushSync(apply);
  });
  latest = vt;
  try {
    await vt.ready;
    const box = origin instanceof Element ? origin.getBoundingClientRect() : null;
    const { x, y } = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : (origin as RevealPoint);
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.animate(
      { clipPath: waveFrames(x, y, r) },
      { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
    );
    await vt.finished;
  } catch {
    // A newer reveal took over, or the tab is hidden. The change itself is applied.
  } finally {
    if (latest === vt) {
      latest = null;
      delete root.dataset.themeSwitch;
    }
  }
}

/**
 * Light / dark switch. The new theme spreads out of the button as a soft, rippling
 * wave (View Transitions API, falls back to an instant switch); the icon turns.
 * You own the theme state: apply it in `onChange` (class, data attribute, cookie...).
 */
export function ThemeToggle({
  theme,
  onChange,
  label = (next) => `Switch to ${next} mode`,
  className,
}: {
  theme: Theme;
  onChange: (next: Theme) => void;
  label?: (next: Theme) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const next: Theme = theme === "dark" ? "light" : "dark";

  const toggle = () => revealTheme(ref.current, () => onChange(next));

  return (
    <button
      ref={ref}
      type="button"
      onClick={toggle}
      aria-label={label(next)}
      title={label(next)}
      className={cn("grid size-10 place-items-center rounded-full transition-colors hover:bg-well", className)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={theme}
          className="grid place-items-center"
          initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -90, scale: 0.5 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.5 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
