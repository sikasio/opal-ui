import type { Metadata } from "next";
import { Tajawal, Urbanist } from "next/font/google";
import { OpalToaster as Toaster } from "@/registry/opal/toast";
import { I18nProvider } from "@/lib/i18n/client";
import { AppearanceProvider } from "@/lib/appearance-client";
import { getAppearance, getI18n } from "@/lib/i18n/server";
import "./globals.css";

// Reads the language cookie (and later the admin session) on every request.
export const instant = false;

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: { default: `${t.meta.title} | ${t.meta.brand}`, template: `%s | ${t.meta.brand}` },
    description: t.meta.description,
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { locale, t, dir } = await getI18n();
  const { theme, palette } = await getAppearance();
  return (
    <html
      lang={locale}
      dir={dir}
      data-theme={theme}
      data-palette={palette}
      className={`${urbanist.variable} ${tajawal.variable} h-full`}
    >
      <body className="min-h-full">
        <div className="mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-50 focus:rounded-full focus:bg-pill focus:px-4 focus:py-2 focus:button-sm focus:text-on-pill"
        >
          {t.common.skip}
        </a>
        <I18nProvider locale={locale}>
          <AppearanceProvider theme={theme} palette={palette}>
            {children}
          </AppearanceProvider>
          <Toaster dir={dir} position="bottom-center" offset={{ bottom: 92 }} mobileOffset={{ bottom: 92 }} />
        </I18nProvider>
      </body>
    </html>
  );
}
