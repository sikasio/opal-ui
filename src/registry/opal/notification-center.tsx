"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, Checks } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export interface Notice {
  id: string;
  title: ReactNode;
  body?: ReactNode;
  time: string;
  icon?: ReactNode;
  /** Any CSS colour behind the icon. */
  tone?: string;
  read?: boolean;
}

const CALM = [0.22, 1, 0.36, 1] as const;

/** Icon colour for a tinted dot: a dark shade of the same hue, or a light one when the tone itself is dark. */
const inkOn = (tone: string) => `oklch(from ${tone} calc(0.34 + 0.6 * clamp(0, (0.6 - l) * 1000, 1)) min(c * 1.4, 0.11) h / 1)`;

/**
 * A bell with an unread badge that opens a panel of notices. Click a notice to
 * mark it read, or mark them all at once. Closes on Escape or a click outside.
 * You own the list: update `read` in `onRead` / `onReadAll`.
 */
export function NotificationCenter({
  items,
  onRead,
  onReadAll,
  title = "Notifications",
  empty = "You're all caught up.",
  readAllLabel = "Mark all read",
  unreadLabel = "unread",
  align = "end",
}: {
  items: Notice[];
  onRead: (id: string) => void;
  onReadAll: () => void;
  title?: string;
  empty?: ReactNode;
  readAllLabel?: string;
  /** Read out after the number of unread notices. */
  unreadLabel?: string;
  align?: "start" | "end";
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const unread = items.filter((i) => !i.read).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread ? `${title}, ${unread} ${unreadLabel}` : title}
        className="relative grid size-10 place-items-center rounded-full transition-colors duration-300 hover:bg-well"
      >
        <motion.span
          className="grid place-items-center"
          animate={unread && !reduce ? { rotate: [0, -14, 12, -8, 5, 0] } : { rotate: 0 }}
          transition={{ duration: 0.9, ease: "easeInOut", delay: 0.4 }}
          key={unread}
        >
          <Bell className="size-[19px]" />
        </motion.span>
        <AnimatePresence>
          {unread > 0 && (
            <motion.span
              key="badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.3, ease: CALM }}
              className="absolute -end-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--op-coral)] px-1 text-[10px] font-bold text-[#2a1418] ring-2 ring-[var(--op-bg)]"
            >
              {unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={title}
            className={cn("float absolute top-[calc(100%+10px)] z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-[22px] text-ink", align === "end" ? "end-0 origin-top-right rtl:origin-top-left" : "start-0 origin-top-left rtl:origin-top-right")}
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -4, transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, ease: CALM }}
          >
            <header className="flex items-center justify-between gap-3 px-4 pb-2 pt-4">
              <b className="text-sm font-bold">{title}</b>
              {unread > 0 && (
                <button type="button" onClick={onReadAll} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-well hover:text-ink">
                  <Checks className="size-3.5" weight="bold" />
                  {readAllLabel}
                </button>
              )}
            </header>
            {items.length === 0 ? (
              <p className="px-4 pb-6 pt-4 text-center text-sm text-muted-foreground">{empty}</p>
            ) : (
              <ul className="thin-scroll grid max-h-[380px] gap-0.5 overflow-y-auto p-2 pt-0" data-lenis-prevent>
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => onRead(n.id)}
                      className="flex w-full items-start gap-3 rounded-[14px] p-2.5 text-start transition-colors hover:bg-well"
                    >
                      {n.icon && (
                        <span className="grid size-9 flex-none place-items-center rounded-full text-ink" style={n.tone ? { background: n.tone, color: inkOn(n.tone) } : { background: "var(--op-primary-soft)" }}>
                          {n.icon}
                        </span>
                      )}
                      <span className="grid min-w-0 flex-1 gap-0.5">
                        <span className={cn("text-sm", !n.read && "font-semibold")}>{n.title}</span>
                        {n.body && <span className="text-xs text-muted-foreground">{n.body}</span>}
                        <span className="text-[11px] text-faint">{n.time}</span>
                      </span>
                      <span
                        aria-label={n.read ? undefined : unreadLabel}
                        className={cn("mt-1.5 size-2 flex-none rounded-full bg-[var(--op-primary)] transition-opacity duration-300", n.read && "opacity-0")}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
