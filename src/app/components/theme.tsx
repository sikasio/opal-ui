"use client";

import { useAppearance } from "@/lib/appearance-client";
import { ThemeToggle } from "@/registry/opal/theme-toggle";

/** The registry ThemeToggle wired to this site's cookie and data-theme attribute. */
export function DocsThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useAppearance();
  return <ThemeToggle className={className} theme={theme} onChange={setTheme} />;
}
