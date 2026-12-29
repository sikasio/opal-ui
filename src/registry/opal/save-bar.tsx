"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Warning } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { revealTheme, type RevealPoint } from "./theme-toggle";

const CALM: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** The browser's Navigation API, which can stop a back press before the page changes. */
interface TraverseEvent extends Event {
  navigationType: string;
  destination: { key: string };
}
type BrowserNavigation = EventTarget & { traverseTo: (key: string) => { finished: Promise<unknown> } };

export interface LeaveGuard {
  /** Tries to leave in a row. Back to 0 after an edit, a save or an undo. */
  tries: number;
  /** Someone tried to leave and hasn't saved, undone or kept editing yet. */
  blocked: boolean;
  /** Where they last pressed, so the page can turn red from there. */
  from: RevealPoint;
  /** Stop a move of your own, such as switching a tab. `go` runs after a save or an undo. */
  block: (go?: () => void) => void;
  /** They kept editing: forget where they were going. Call it on every change. */
  stay: () => void;
  /** Call it with the undo, or once the save worked. They go on as soon as `active` is false. */
  resume: () => void;
}

/**
 * Keeps people on the page while `active` (unsaved changes). Links, page forms and
 * the back button are stopped and remembered. Closing or reloading the browser tab
 * shows the browser's own warning, which no site can restyle.
 *
 * Browsers let a second back press in a row through, so nobody can be trapped, and
 * older ones can't stop the first.
 */
export function useLeaveGuard(
  active: boolean,
  {
    navigate,
    watch = true,
  }: {
    /** Opens an address, such as your router's push. Without it, the page loads normally. */
    navigate?: (href: string) => void;
    /** Watch links, forms, back and reload. Off, only your own `block` calls count. */
    watch?: boolean;
  } = {},
): LeaveGuard {
  const [tries, setTries] = useState(0);
  const [from, setFrom] = useState<RevealPoint>({ x: 0, y: 0 });
  const pressed = useRef<RevealPoint | null>(null);
  const wanted = useRef<(() => void) | null>(null);
  const ready = useRef<(() => void) | null>(null);
  const open = useRef(navigate);
  const unsaved = useRef(active);
  useEffect(() => {
    open.current = navigate;
    unsaved.current = active;
  });

  const block = useCallback((go?: () => void) => {
    wanted.current = go ?? null;
    ready.current = null;
    setFrom(pressed.current ?? { x: innerWidth / 2, y: innerHeight });
    setTries((n) => n + 1);
  }, []);
  const stay = useCallback(() => {
    wanted.current = null;
    ready.current = null;
    setTries(0);
  }, []);
  const resume = useCallback(() => {
    const go = wanted.current;
    wanted.current = null;
    setTries(0);
    // A slow save may already have cleared `active`. Then there is nothing to wait for.
    if (unsaved.current) ready.current = go;
    else go?.();
  }, []);

  useEffect(() => {
    if (!active) {
      const go = ready.current;
      ready.current = null;
      go?.();
      return;
    }
    const press = (e: PointerEvent) => {
      pressed.current = { x: e.clientX, y: e.clientY };
    };
    const key = () => {
      const box = document.activeElement?.getBoundingClientRect();
      pressed.current = box?.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
    };
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (!a?.href || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
      // Router links see defaultPrevented and stay; open menus still close.
      e.preventDefault();
      const href = url.pathname + url.search + url.hash;
      block(() => (open.current ? open.current(href) : location.assign(href)));
    };
    const submit = (e: SubmitEvent) => {
      // Only forms that load a page, such as sign out.
      if (!(e.target instanceof HTMLFormElement) || !e.target.getAttribute("action")) return;
      e.preventDefault();
      block();
    };
    const nav = (window as unknown as { navigation?: BrowserNavigation }).navigation;
    const traverse = (event: Event) => {
      const e = event as TraverseEvent;
      if (e.navigationType !== "traverse" || !e.cancelable) return;
      e.preventDefault();
      const { key: to } = e.destination;
      block(() => void nav?.traverseTo(to).finished.catch(() => {}));
    };
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();

    const off = new AbortController();
    const on = { capture: true, signal: off.signal };
    window.addEventListener("pointerdown", press, on);
    window.addEventListener("keydown", key, on);
    if (watch) {
      window.addEventListener("click", click, on);
      window.addEventListener("submit", submit, on);
      window.addEventListener("beforeunload", unload, on);
      nav?.addEventListener("navigate", traverse, { signal: off.signal });
    }
    return () => off.abort();
  }, [active, watch, block]);

  return { tries, blocked: active && tries > 0, from, block, stay, resume };
}

/** How hard each try hits: pixels, turns and seconds. */
const force = [
  { bar: 7, swings: 5, hop: 0, tilt: 0.15, pop: 0.03, page: 0, time: 0.45, buzz: [35] },
  { bar: 15, swings: 8, hop: 9, tilt: 0.5, pop: 0.05, page: 2, time: 0.65, buzz: [50, 40, 70] },
  { bar: 19, swings: 11, hop: 15, tilt: 0.8, pop: 0.07, page: 5, time: 0.85, buzz: [70, 40, 70, 40, 110] },
  { bar: 21, swings: 14, hop: 20, tilt: 1, pop: 0.08, page: 7, time: 1.05, buzz: [90, 40, 90, 40, 90, 40, 160] },
];
/**
 * Left and right, fading out, with two hops and a slight turn. Plain `transform`
 * keyframes run on the graphics chip, so it stays smooth while the page is busy.
 */
function shake(el: Element, { x, n, hop = 0, tilt = 0, time }: { x: number; n: number; hop?: number; tilt?: number; time: number }) {
  const frames = Array.from({ length: n + 2 }, (_, i) => {
    // Full strength for the first third, so the start of the red wave never hides it.
    const side = i === 0 || i > n ? 0 : (i % 2 ? -1 : 1) * Math.min(1, 1.5 * (1 - (i - 1) / n));
    const at = i / (n + 1);
    const lift = -hop * (at < 0.5 ? 1 : 0.5) * Math.abs(Math.sin(at * 2 * Math.PI));
    return { transform: `translate(${side * x}px, ${lift}px) rotate(${side * tilt}deg)` };
  });
  el.animate(frames, { duration: time * 1000 });
}
function pop(el: Element, size: number) {
  const frames = [1, 1 + size, 1, 1 + size * 0.7, 1].map((k) => ({ transform: `scale(${k})`, easing: "ease-in-out" }));
  el.animate(frames, { duration: 800, delay: 200 });
}

/** The page's own colours come back after this long without another try. The bar stays red. */
const CALM_AFTER = 10_000;

let shown = 0;
/** 0 is calm, 1 red, 2 deep red. The colours live in opal.css. */
function tintPage(level: number, from: RevealPoint) {
  if (level === shown) return;
  shown = level;
  void revealTheme(from, () => {
    const root = document.documentElement;
    if (shown) root.dataset.alarm = String(shown);
    else delete root.dataset.alarm;
  });
}
const bottom = (): RevealPoint => ({ x: innerWidth / 2, y: innerHeight - 60 });

export interface SaveBarLabels {
  save: string;
  undo: string;
  /** The buttons once someone tried to leave: they save or undo, then go on. */
  saveAndGo: string;
  undoAndGo: string;
  /** Shown while `canSave` is false. */
  fix: string;
  /** One line per try; the last one stays. */
  blocked: string[];
}

const words: SaveBarLabels = {
  save: "Save",
  undo: "Undo",
  saveAndGo: "Save and continue",
  undoAndGo: "Undo and continue",
  fix: "Fix the errors first",
  blocked: ["Wait, you have unsaved changes.", "Still not saved. Save or undo first.", "Save or undo to leave this page."],
};

/**
 * A bar that rises when something is unsaved. If someone tries to leave, it shakes,
 * harder each time. The third try turns the whole page red in a wave, the fourth
 * deep red. Saving, undoing or more editing calms everything down.
 */
export function SaveBar({
  show,
  message,
  guard,
  onSave,
  onUndo,
  canSave = true,
  tint = true,
  labels,
  className,
  area,
  dir,
}: {
  show: boolean;
  /** What is unsaved, such as "2 unsaved changes". */
  message: string;
  /** From `useLeaveGuard`. Leave it out for a bar that never blocks. */
  guard?: LeaveGuard;
  onSave: () => void;
  onUndo: () => void;
  /** False while the form has errors. */
  canSave?: boolean;
  /** Turn the page red from the third try. */
  tint?: boolean;
  labels?: Partial<SaveBarLabels>;
  className?: string;
  /** The part of the page that shakes with the bar. Default: the closest `<main>`. */
  area?: RefObject<HTMLElement | null>;
  /** Reading direction. Follows the page when left out. */
  dir?: "ltr" | "rtl";
}) {
  const reduce = useReducedMotion();
  const tries = guard?.blocked ? guard.tries : 0;
  const from = guard?.from;
  const level = tint ? Math.min(2, Math.max(0, tries - 2)) : 0;

  useEffect(() => {
    tintPage(level, level && from ? from : bottom());
    if (!level) return;
    const timer = setTimeout(() => tintPage(0, bottom()), CALM_AFTER);
    return () => clearTimeout(timer);
  }, [level, tries, from]);
  // Never leave a page red behind.
  useEffect(() => () => tintPage(0, bottom()), []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="save-bar"
          dir={dir}
          className={cn("sticky bottom-5 z-30", className)}
          // Its own layer while blocked, so it is seen shaking above the red wave.
          style={{ viewTransitionName: tries ? "opal-save-bar" : "none" }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.96, transition: { duration: 0.25, ease: CALM } }}
          transition={{ duration: 0.5, ease: CALM }}
        >
          <Bar tries={tries} message={message} canSave={canSave} onSave={onSave} onUndo={onUndo} area={area} labels={{ ...words, ...labels }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Bar({
  tries,
  message,
  canSave,
  onSave,
  onUndo,
  area,
  labels: l,
}: {
  tries: number;
  message: string;
  canSave: boolean;
  onSave: () => void;
  onUndo: () => void;
  area?: RefObject<HTMLElement | null>;
  labels: SaveBarLabels;
}) {
  const reduce = useReducedMotion();
  const scope = useRef<HTMLDivElement>(null);
  const blocked = tries > 0;

  useEffect(() => {
    if (!tries) return;
    const f = force[Math.min(tries, force.length) - 1];
    // Android phones buzz. iPhone browsers have no vibration.
    if ("vibrate" in navigator) navigator.vibrate(f.buzz);
    if (reduce || !scope.current) return;
    // Phones have little room at the sides, so nothing moves past the page margin.
    const room = innerWidth >= 640 ? 1 : 0.4;
    shake(scope.current, { x: f.bar * room, n: f.swings, hop: f.hop, tilt: f.tilt, time: f.time });
    scope.current.querySelectorAll("button").forEach((b) => pop(b, f.pop));
    const page = area ? area.current : scope.current.closest("main");
    if (page && f.page) shake(page, { x: f.page * room, n: f.swings, time: f.time });
  }, [tries, reduce, area]);

  const text = !canSave ? l.fix : blocked ? l.blocked[Math.min(tries, l.blocked.length) - 1] : message;
  const button = "inline-flex h-9 flex-none items-center justify-center whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold outline-none transition-[background-color,opacity] duration-300 focus-visible:ring-2 focus-visible:ring-current disabled:pointer-events-none disabled:opacity-50";
  return (
    <div
      ref={scope}
      className={cn(
        "flex flex-wrap items-center justify-end gap-x-2 gap-y-2.5 rounded-[26px] p-2.5 ps-5 shadow-[0_20px_40px_-18px_rgba(10,20,30,.5)] transition-colors duration-300",
        blocked ? "bg-[var(--op-alarm,#b3201f)] text-[var(--op-on-alarm,#fff)]" : "bg-pill text-on-pill",
      )}
    >
      <p role={blocked ? "alert" : "status"} className={cn("flex min-w-0 flex-1 items-center gap-2 text-[13.5px] font-semibold text-pretty", blocked && "max-sm:basis-full max-sm:py-1")}>
        {blocked && <Warning className="size-5 flex-none" weight="fill" aria-hidden />}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: CALM }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </p>
      <button type="button" onClick={onUndo} className={cn(button, "hover:bg-current/15", blocked && "shadow-[inset_0_0_0_1.5px_currentColor]")}>
        {blocked ? l.undoAndGo : l.undo}
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={!canSave}
        className={cn(button, "hover:opacity-90", blocked ? "bg-[var(--op-on-alarm,#fff)] text-[var(--op-alarm,#b3201f)]" : "bg-on-pill text-pill")}
      >
        {blocked ? l.saveAndGo : l.save}
      </button>
    </div>
  );
}
