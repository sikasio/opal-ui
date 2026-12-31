"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react";
import { docPath, docs } from "@/lib/docs/components";
import { templates } from "@/lib/templates";
import { cn } from "@/lib/utils";

interface Hit {
  group: "Pages" | "Components" | "Templates";
  title: string;
  hint: string;
  href: string;
}

const index: Hit[] = [
  { group: "Pages", title: "Home", hint: "Landing page", href: "/" },
  { group: "Pages", title: "Installation", hint: "Set up shadcn and the Opal theme", href: "/components" },
  { group: "Pages", title: "Font", hint: "Opal UI Sans, English and Arabic", href: "/components/font" },
  { group: "Pages", title: "Templates", hint: "Full dashboards", href: "/templates" },
  ...docs.map((d) => ({ group: "Components" as const, title: d.title, hint: `${d.group}. ${d.description}`, href: docPath(d) })),
  ...templates.map((t) => ({ group: "Templates" as const, title: t.title, hint: t.description, href: t.href })),
];

const noop = () => () => {};
const CALM = [0.22, 1, 0.36, 1] as const;

/** Global search for the site: a button in the navbar and a ⌘K / Ctrl K / "/" palette. */
export function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const router = useRouter();
  const reduce = useReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const mac = useSyncExternalStore(noop, () => /Mac|iPhone|iPad/.test(navigator.platform), () => true);

  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return index.slice(0, 9);
    return index
      .map((h) => {
        const title = h.title.toLowerCase();
        const text = `${title} ${h.hint.toLowerCase()}`;
        if (!words.every((w) => text.includes(w))) return null;
        const score = (title.startsWith(words[0]) ? 3 : 0) + (title.includes(words[0]) ? 2 : 0);
        return { h, score };
      })
      .filter((x): x is { h: Hit; score: number } => !!x)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.h);
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), 30);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setQ("");
    setSel(0);
  };
  const go = (h: Hit | undefined) => {
    if (!h) return;
    close();
    router.push(h.href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 w-full max-w-64 items-center gap-2 rounded-full bg-well ps-3.5 pe-2 text-sm text-muted-foreground transition-colors duration-300 hover:text-ink max-md:w-10 max-md:justify-center max-md:p-0"
        aria-label="Search"
      >
        <MagnifyingGlass className="size-4 flex-none" />
        <span className="flex-1 text-start max-md:hidden">Search</span>
        <kbd className="rounded-md bg-glass-3 px-1.5 py-0.5 font-sans text-[11px] font-semibold shadow-[inset_0_0_0_1px_var(--op-line)] max-md:hidden">{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div className="fixed inset-0 z-[70] grid justify-items-center px-3 pt-[12vh]" data-lenis-prevent>
                <motion.div className="absolute inset-0 bg-[rgba(12,10,24,.35)] backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Search Opal UI"
                  className="float relative h-fit w-full max-w-xl overflow-hidden rounded-[24px] text-ink"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.35, ease: CALM }}
                >
                  <label className="flex items-center gap-3 border-b border-line px-4">
                    <MagnifyingGlass className="size-5 flex-none text-muted-foreground" />
                    <span className="sr-only">Search components, templates and pages</span>
                    <input
                      ref={input}
                      value={q}
                      onChange={(e) => {
                        setQ(e.target.value);
                        setSel(0);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setSel((s) => Math.min(hits.length - 1, s + 1));
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setSel((s) => Math.max(0, s - 1));
                        } else if (e.key === "Enter") go(hits[sel]);
                        else if (e.key === "Escape") close();
                      }}
                      placeholder="Search components, templates and pages"
                      className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-faint"
                      role="combobox"
                      aria-expanded="true"
                      aria-controls="site-search-results"
                      aria-activedescendant={hits[sel] ? `hit-${sel}` : undefined}
                    />
                    <kbd className="rounded-md bg-well px-1.5 py-0.5 font-sans text-[11px] font-semibold text-muted-foreground">Esc</kbd>
                  </label>
                  <ul id="site-search-results" role="listbox" className="thin-scroll max-h-[min(420px,60vh)] overflow-y-auto p-2">
                    {hits.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted-foreground">Nothing matches “{q}”. Try a component name like “chart”.</li>}
                    {hits.map((h, i) => {
                      const head = h.group !== hits[i - 1]?.group ? h.group : null;
                      return (
                        <li key={h.href + h.title} role="presentation">
                          {head && <p className="px-3 pb-1 pt-2.5 text-xs font-semibold text-faint">{head}</p>}
                          <button
                            id={`hit-${i}`}
                            type="button"
                            role="option"
                            aria-selected={i === sel}
                            onMouseMove={() => setSel(i)}
                            onClick={() => go(h)}
                            className={cn("flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-start transition-colors", i === sel && "bg-well")}
                          >
                            <span className="grid min-w-0 flex-1">
                              <span className="font-semibold">{h.title}</span>
                              <span className="truncate text-xs text-muted-foreground">{h.hint}</span>
                            </span>
                            <ArrowRight className={cn("size-4 flex-none text-faint transition-opacity", i === sel ? "opacity-100" : "opacity-0")} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
