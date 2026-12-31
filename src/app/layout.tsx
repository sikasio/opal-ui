import type { Metadata } from "next";
import localFont from "next/font/local";
import { OpalToaster as Toaster } from "@/registry/opal/toast";
import { AppearanceProvider } from "@/lib/appearance-client";
import { getAppearance } from "@/lib/i18n/server";
import { BRAND, SITE_URL } from "@/lib/site";
import "./globals.css";

// Reads the theme and palette cookies on every request.
export const instant = false;

// Opal's own font: English and Arabic in one family. Built in /font.
const opalSans = localFont({
  variable: "--font-opal",
  src: [
    { path: "../../public/fonts/OpalUISans-Regular.woff2", weight: "400" },
    { path: "../../public/fonts/OpalUISans-Medium.woff2", weight: "500" },
    { path: "../../public/fonts/OpalUISans-SemiBold.woff2", weight: "600" },
    { path: "../../public/fonts/OpalUISans-Bold.woff2", weight: "700" },
  ],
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
      className={`${opalSans.variable} h-full`}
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
