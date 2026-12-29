"use client";

import { useLayoutEffect, useRef } from "react";
import { AnimatePresence, animate, motion, useAnimate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Check, LockSimple, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const CALM: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DRAW: [number, number, number, number] = [0.65, 0, 0.35, 1];

/** Track 52 by 30, thumb 22. The gap from each side, off and on. */
const NEAR = 4;
const FAR = 26;

/**
 * An on and off switch whose thumb stretches toward its new side, then settles,
 * while the colour spreads behind it. `locked` still takes the press: it shakes
 * its head and calls `onLockedPress`, so you can say why.
 */
export function StretchSwitch({
  checked,
  onChange,
  label,
  disabled = false,
  locked = false,
  onLockedPress,
  className,
  dir,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Accessible name: what it turns on. */
  label: string;
  disabled?: boolean;
  /** Can't be changed yet, but says so when pressed. */
  locked?: boolean;
  onLockedPress?: () => void;
  className?: string;
  /** Reading direction. Follows the page when left out. */
  dir?: "ltr" | "rtl";
}) {
  const reduce = useReducedMotion();
  const [scope, shake] = useAnimate<HTMLButtonElement>();
  const left = useMotionValue(checked ? FAR : NEAR);
  const right = useMotionValue(checked ? NEAR : FAR);
  const clip = useTransform([left, right], ([l, r]) => `inset(4px ${r}px 4px ${l}px round 999px)`);
  const first = useRef(true);

  useLayoutEffect(() => {
    const l = checked ? FAR : NEAR;
    const r = checked ? NEAR : FAR;
    if (first.current || reduce) {
      first.current = false;
      left.set(l);
      right.set(r);
      return;
    }
    // The front edge leaves first and the back edge catches up.
    const front = { duration: 0.26, ease: CALM };
    const back = { duration: 0.46, ease: DRAW };
    const a = animate(left, l, checked ? back : front);
    const b = animate(right, r, checked ? front : back);
    return () => {
      a.stop();
      b.stop();
    };
  }, [checked, reduce, left, right]);

  const Icon = locked ? LockSimple : checked ? Check : X;
  return (
    <button
      ref={scope}
      dir={dir}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled || locked}
      disabled={disabled}
      onClick={() => {
        if (!locked) return onChange(!checked);
        if (!reduce) shake(scope.current, { x: [0, -5, 5, -3, 2, 0] }, { duration: 0.42, ease: "easeOut" });
        onLockedPress?.();
      }}
      className={cn(
        "relative h-[30px] w-[52px] flex-none rounded-full outline-none after:absolute after:-inset-2 focus-visible:ring-2 focus-visible:ring-[var(--op-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        locked && "opacity-60",
        className,
      )}
    >
      {/* Drawn left to right, then mirrored as one piece on right to left pages. */}
      <span aria-hidden className="absolute inset-0 overflow-hidden rounded-full bg-[var(--op-line-2)] rtl:-scale-x-100">
        <motion.span
          className="absolute inset-0 bg-success"
          initial={false}
          animate={{ clipPath: `circle(${checked ? 130 : 0}% at 72% 50%)` }}
          transition={{ duration: reduce ? 0 : 0.45, ease: CALM }}
        />
        <span className="absolute inset-0 drop-shadow-[0_2px_3px_rgba(10,20,30,.28)]">
          <motion.span className="absolute inset-0 bg-white" style={{ clipPath: clip }} />
        </span>
        <motion.span
          className="absolute left-1 top-1 grid size-[22px] place-items-center"
          initial={false}
          animate={{ x: checked ? FAR - NEAR : 0 }}
          transition={{ duration: reduce ? 0 : 0.4, ease: CALM }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={locked ? "lock" : checked ? "on" : "off"}
              className="grid place-items-center"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: -70 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: 70 }}
              transition={{ duration: 0.3, ease: CALM }}
            >
              {/* A check is a picture, so it is turned back. */}
              <Icon className={cn("size-3 rtl:-scale-x-100", checked && !locked ? "text-[#1b5e4a]" : "text-[#5a6770]")} weight="bold" />
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </span>
    </button>
  );
}
