import type { Metadata } from "next";
import { AppShell } from "@/components/admin/shell";

// The demo admin is for trying the kit, not for search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Reads the language cookie (and later the admin session) on every request.
export const instant = false;

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
