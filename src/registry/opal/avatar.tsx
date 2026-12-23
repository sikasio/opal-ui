import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    // The invisible joint keeps two Arabic initials from joining into one word.
    .join("\u200c");

/** A soft colour picked from the name, so the same person always gets the same tint. */
const hue = (name: string) => ([...name].reduce((a, c) => a + c.charCodeAt(0), 0) * 47) % 360;

const sizes = { sm: "size-7 text-[11px]", md: "size-9 text-xs", lg: "size-14 text-base" } as const;

/** Photo or initials on a tint derived from the name. */
export function Avatar({ name, src, size = "md", className }: { name: string; src?: string | null; size?: keyof typeof sizes; className?: string }) {
  return (
    <span
      title={name}
      className={cn("relative inline-grid flex-none place-items-center overflow-hidden rounded-full font-semibold", sizes[size], className)}
      style={{ background: `oklch(0.88 0.06 ${hue(name)})`, color: `oklch(0.32 0.08 ${hue(name)})` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- plain img so it works outside Next.js */}
      {src ? <img src={src} alt="" className="size-full object-cover" /> : <span aria-hidden>{initials(name)}</span>}
      <span className="sr-only">{name}</span>
    </span>
  );
}

/** Overlapping avatars with a "+N" chip when there are more than `max`. */
export function AvatarStack({ names, max = 4, size = "sm" }: { names: string[]; max?: number; size?: keyof typeof sizes }) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <span className="flex items-center -space-x-2 rtl:space-x-reverse">
      {shown.map((n) => (
        <Avatar key={n} name={n} size={size} className="ring-2 ring-[var(--op-bg)]" />
      ))}
      {rest > 0 && (
        <span className={cn("relative inline-grid place-items-center rounded-full bg-well font-semibold ring-2 ring-[var(--op-bg)]", sizes[size])}>+{rest}</span>
      )}
    </span>
  );
}
