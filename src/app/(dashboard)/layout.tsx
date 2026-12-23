import type { Metadata } from "next";
import { AppShell } from "@/components/admin/shell";
import { getLocale } from "@/lib/i18n/server";
import { LanguageScope } from "@/lib/i18n/scope";

// The demo admin is for trying the kit, not for search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Reads the language cookie (and later the admin session) on every request.
export const instant = false;

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <LanguageScope locale={await getLocale()}>
      <AppShell>{children}</AppShell>
    </LanguageScope>
  );
}
