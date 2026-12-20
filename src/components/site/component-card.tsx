import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { docPath, type DocEntry } from "@/lib/docs/components";
import type { Badge } from "@/lib/docs/badges";

/** A component in a grid: a picture of it in both themes, its name, badge and one line. */
export function ComponentCard({ d, badge, priority = false }: { d: DocEntry; badge?: Badge; priority?: boolean }) {
  return (
    <Link
      href={docPath(d)}
      className="pane group grid h-full content-start gap-3 p-2 outline-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[var(--op-primary)] active:scale-[0.99]"
    >
      <span className="relative block aspect-[16/10] overflow-hidden rounded-[18px] bg-glass-2 shadow-[inset_0_0_0_1px_var(--op-line)]">
        {(["light", "dark"] as const).map((t) => (
          <Image
            key={t}
            src={`/thumbs/${d.slug}-${t}.webp`}
            alt=""
            fill
            sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
            priority={priority}
            className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${t === "light" ? "dark:hidden" : "hidden dark:block"}`}
          />
        ))}
      </span>
      <span className="grid gap-1 px-2 pb-2">
        <span className="flex items-center gap-2">
          <span className="font-semibold text-ink">{d.title}</span>
          {badge && (
            <span className={badge === "New" ? "rounded-full bg-brand-soft px-2 text-xs font-semibold leading-5 text-primary" : "rounded-full bg-info-soft px-2 text-xs font-semibold leading-5 text-info"}>{badge}</span>
          )}
          <ArrowUpRight className="ms-auto size-4 text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
        </span>
        <span className="text-sm text-muted-foreground text-pretty">{d.description}</span>
      </span>
    </Link>
  );
}
