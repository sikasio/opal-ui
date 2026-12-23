"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { PALETTE_COOKIE, parsePalette, parseTheme, savePref, THEME_COOKIE, type Palette, type Theme } from "./prefs";

const AppearanceContext = createContext<{ theme: Theme; palette: Palette }>({
  theme: "light",
  palette: "opal",
});

export function AppearanceProvider({
  theme,
  palette,
  children,
}: {
  theme: Theme;
  palette: Palette;
  children: ReactNode;
}) {
  return <AppearanceContext.Provider value={{ theme, palette }}>{children}</AppearanceContext.Provider>;
}

export const useInitialAppearance = () => useContext(AppearanceContext);

const watch = (cb: () => void) => {
  const seen = new MutationObserver(cb);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-palette"] });
  return () => seen.disconnect();
};
const setTheme = (t: Theme) => {
  document.documentElement.dataset.theme = t;
  savePref(THEME_COOKIE, t);
};
const setPalette = (p: Palette) => {
  document.documentElement.dataset.palette = p;
  savePref(PALETTE_COOKIE, p);
};

/** The current theme and palette, read from <html>, so every switch on a page agrees. */
export function useAppearance() {
  const first = useInitialAppearance();
  const theme = useSyncExternalStore(watch, () => parseTheme(document.documentElement.dataset.theme), () => first.theme);
  const palette = useSyncExternalStore(watch, () => parsePalette(document.documentElement.dataset.palette), () => first.palette);
  return { theme, palette, setTheme, setPalette };
}
