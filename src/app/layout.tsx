import type { Metadata } from "next";
import { Tajawal, Urbanist } from "next/font/google";
import { OpalToaster as Toaster } from "@/registry/opal/toast";
import { AppearanceProvider } from "@/lib/appearance-client";
import { getAppearance } from "@/lib/i18n/server";
import { BRAND, SITE_URL } from "@/lib/site";
import "./globals.css";

// Reads the theme and palette cookies on every request.
export const instant = false;

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

const urbanist = Urbanist({
  variable: "--font-urbanist",
  // Next's automatic fallback is Arial, which has Arabic letters and would sit in front of Tajawal.
  adjustFontFallback: false,
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const DESCRIPTION =
  "Opal UI by Sikasio: free, open source React components for CRM and admin dashboards. KPI tiles, charts, data tables, a pipeline board, toasts, drawers and flow diagrams, copied in with the shadcn CLI.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND}: React dashboard components`, template: "%s | Opal UI" },
  description: DESCRIPTION,
  applicationName: "Opal UI",
  authors: [{ name: "Mahmoud Omar", url: "https://github.com/MahmoudSayed0" }],
  creator: "Sikasio",
  publisher: "Sikasio",
  keywords: ["Opal UI", "Sikasio", "React components", "shadcn registry", "dashboard components", "CRM components", "admin dashboard", "Tailwind CSS", "Next.js", "RTL"],
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: BRAND, url: SITE_URL, title: `${BRAND}: React dashboard components`, description: DESCRIPTION, locale: "en_US" },
  twitter: { card: "summary_large_image", title: `${BRAND}: React dashboard components`, description: DESCRIPTION },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { theme, palette } = await getAppearance();
  return (
    // The site is in English. Only the demo admin changes language: see LanguageScope.
    <html
      lang="en"
      dir="ltr"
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
        <AppearanceProvider theme={theme} palette={palette}>
          {children}
        </AppearanceProvider>
        <Toaster position="bottom-center" offset={{ bottom: 92 }} mobileOffset={{ bottom: 92 }} />
      </body>
    </html>
  );
}
