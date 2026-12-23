"use client";

import { useLayoutEffect, type ReactNode } from "react";
import { SkipLink } from "@/components/site/skip-link";
import { I18nProvider } from "./client";
import { dictionaries, type Locale } from "./dictionaries";

/**
 * Language and direction for the demo admin only. The rest of the site is
 * written in English, so it must never pick up the demo's Arabic.
 * The wrapper covers the first paint; <html> is updated too, for menus,
 * drawers and toasts that render outside it, and put back on the way out.
 */
export function LanguageScope({ locale, children }: { locale: Locale; children: ReactNode }) {
  const dir = locale === "ar" ? "rtl" : "ltr";
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    return () => {
      root.lang = "en";
      root.dir = "ltr";
    };
  }, [locale, dir]);
  return (
    <div lang={locale} dir={dir} className="contents">
      <SkipLink label={dictionaries[locale].common.skip} />
      <I18nProvider locale={locale}>{children}</I18nProvider>
    </div>
  );
}
