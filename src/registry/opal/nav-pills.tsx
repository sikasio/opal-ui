"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface NavPillItem {
  value: string;
  label: ReactNode;
  href?: string;
  badge?: number;
}

const IN_OUT = [0.65, 0, 0.35, 1] as const;
const CALM = [0.22, 1, 0.36, 1] as const;

/**
 * Primary navigation as pills. A dark pill sits under the current item; its two
 * edges travel separately, so it stretches toward the new item and then settles.
 * Pass `href` for links (and `linkAs={Link}` to use your router's link), or
 * handle clicks with `onSelect`.
 */
export function NavPills({
  items,
  value,
  onSelect,
  label = "Main",
  className,
  linkAs: LinkTag = "a",
}: {
  items: NavPillItem[];
  value: string | null;
  onSelect?: (value: string) => void;
  label?: string;
  className?: string;
  /** Component used for items with `href`, e.g. Next.js `Link`. Defaults to `a`. */
  linkAs?: ElementType;
}) {
  const track = useRef<HTMLDivElement>(null);
  const l = useMotionValue(0);
  const r = useMotionValue(0);
  const top = useMotionValue(0);
  const bottom = useMotionValue(0);
  const op = useMotionValue(0);
  const clip = useTransform([l, r, top, bottom], ([a, c, d, e]) => `inset(${d}px ${c}px ${e}px ${a}px round 999px)`);
  const prev = useRef<[number, number] | null>(null);
  const reduce = useReducedMotion();

  const place = useCallback(
    (animated: boolean) => {
      const box = track.current;
      const el = value ? box?.querySelector<HTMLElement>(`[data-pill="${CSS.escape(value)}"]`) : null;
      if (!box || !el || !el.offsetWidth) {
        animate(op, 0, { duration: 0.2 });
        prev.current = null;
        return;
      }
      const W = box.scrollWidth;
      const L0 = el.offsetLeft;
      const R0 = W - (el.offsetLeft + el.offsetWidth);
      top.set(el.offsetTop);
      bottom.set(box.offsetHeight - (el.offsetTop + el.offsetHeight));
      const p = prev.current;
      prev.current = [L0, R0];
      if (!animated || reduce || !p) {
        l.set(L0);
        r.set(R0);
        op.set(1);
        return;
      }
      const right = L0 > p[0];
      animate(l, L0, { duration: right ? 0.55 : 0.36, ease: right ? IN_OUT : CALM });
      animate(r, R0, { duration: right ? 0.36 : 0.55, ease: right ? CALM : IN_OUT });
    },
    [value, reduce, l, r, top, bottom, op],
  );
  useLayoutEffect(() => place(true), [place]);
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [place]);

  const cls = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-[13.5px] font-semibold";
  const row = (copy: boolean) =>
    items.map((item) => {
      const inner = (
        <>
          {item.label}
          {item.badge ? (
            <span className={cn("min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-4", copy ? "bg-white/20 dark:bg-black/15" : "well")}>{item.badge}</span>
          ) : null}
        </>
      );
      if (copy)
        return (
          <span key={item.value} className={cls}>
            {inner}
          </span>
        );
      const props = {
        "data-pill": item.value,
        "aria-current": value === item.value ? ("page" as const) : undefined,
        className: cn(cls, "relative z-[1] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--op-primary)]", value !== item.value && "hover:bg-well"),
        onClick: () => onSelect?.(item.value),
      };
      return item.href ? (
        <LinkTag key={item.value} href={item.href} {...props}>
          {inner}
        </LinkTag>
      ) : (
        <button key={item.value} type="button" {...props}>
          {inner}
        </button>
      );
    });

  return (
    <nav aria-label={label} className={cn("noscroll min-w-0 max-w-full overflow-x-auto rounded-full bg-glass shadow-[inset_0_0_0_1px_var(--op-rim)]", className)}>
      <div ref={track} className="relative flex w-max gap-0.5 p-1">
        {row(false)}
        <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] flex gap-0.5 bg-pill p-1 text-on-pill" style={{ clipPath: clip, opacity: op }}>
          {row(true)}
        </motion.span>
      </div>
    </nav>
  );
}
