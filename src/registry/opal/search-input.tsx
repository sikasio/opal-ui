"use client";

import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/** A round search field with a clear button. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search",
  label = "Search",
  clearLabel = "Clear search",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
  /** Accessible name of the clear button. */
  clearLabel?: string;
  className?: string;
}) {
  return (
    <label className={cn("relative block w-full sm:max-w-xs", className)}>
      <span className="sr-only">{label}</span>
      <MagnifyingGlass className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border-0 bg-glass-2 pe-9 ps-10 text-[13.5px] shadow-[inset_0_0_0_1px_var(--op-line-2)] outline-none transition-shadow duration-300 placeholder:text-faint focus:shadow-[inset_0_0_0_1.5px_var(--op-text)] [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={clearLabel}
          className="absolute end-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-well hover:text-ink"
        >
          <X className="size-3.5" weight="bold" />
        </button>
      )}
    </label>
  );
}
