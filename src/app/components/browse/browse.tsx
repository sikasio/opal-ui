"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SearchInput } from "@/registry/opal/search-input";
import { SegmentedControl } from "@/registry/opal/segmented-control";
import { EmptyState } from "@/registry/opal/empty-state";
import { MagnifyingGlass } from "@phosphor-icons/react";
import type { DocEntry } from "@/lib/docs/components";
import type { Badge } from "@/lib/docs/badges";
import { cn } from "@/lib/utils";

type Row = { d: DocEntry; badge?: Badge; changed: string };
type Sort = "newest" | "az" | "za";
const ease = [0.22, 1, 0.36, 1] as const;

/** Search, filter chips with counts and sort over the component cards (rendered on the server). */
export function Browse({ rows, groups, cards }: { rows: Row[]; groups: string[]; cards: Record<string, React.ReactNode> }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [chip, setChip] = useState("all");
  const [sort, setSort] = useState<Sort>("newest");

  const chips = [
    { id: "all", label: "All", n: rows.length },
    { id: "New", label: "New", n: rows.filter((r) => r.badge === "New").length },
    { id: "Updated", label: "Updated", n: rows.filter((r) => r.badge === "Updated").length },
    ...groups.map((g) => ({ id: g, label: g, n: rows.filter((r) => r.d.group === g).length })),
  ].filter((c) => c.n > 0 || c.id === "all");

  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (chip === "all" || r.badge === chip || r.d.group === chip) &&
        (!k || `${r.d.title} ${r.d.slug} ${r.d.group} ${r.d.description}`.toLowerCase().includes(k)),
    );
    return [...list].sort((a, b) =>
      sort === "az" ? a.d.title.localeCompare(b.d.title) : sort === "za" ? b.d.title.localeCompare(a.d.title) : b.changed.localeCompare(a.changed) || 0,
    );
  }, [rows, q, chip, sort]);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} label="Search components" placeholder="Search components" className="min-w-0 flex-1 basis-64" />
        <SegmentedControl label="Sort" value={sort} onChange={setSort} segments={[{ value: "newest", label: "Newest" }, { value: "az", label: "A to Z" }, { value: "za", label: "Z to A" }]} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {chips.map((c) => {
          const on = chip === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => setChip(c.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[var(--op-primary)] active:scale-[0.98]",
                on ? "bg-pill text-on-pill" : "bg-glass-2 text-muted-foreground shadow-[inset_0_0_0_1px_var(--op-line)] hover:text-ink",
              )}
            >
              {c.label}
              <span className={cn("num text-xs", on ? "opacity-70" : "text-faint")}>{c.n}</span>
            </button>
          );
        })}
        <span className="ms-auto text-sm text-muted-foreground" aria-live="polite">
          Showing <b className="num text-ink">{shown.length}</b> of {rows.length}
        </span>
      </div>

      {shown.length ? (
        <motion.ul layout={!reduce} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((r) => (
              <motion.li
                key={r.d.slug}
                layout={!reduce}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: reduce ? 0 : 0.4, ease }}
              >
                {cards[r.d.slug]}
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      ) : (
        <EmptyState icon={<MagnifyingGlass className="size-6" />} title="No components match" description="Try another word, or show all components." action={<button type="button" onClick={() => (setQ(""), setChip("all"))} className="rounded-full bg-pill px-4 py-2 text-sm font-semibold text-on-pill">Show all</button>} />
      )}
    </div>
  );
}
