import { getLocale } from "@/lib/i18n/server";
import { LanguageScope } from "@/lib/i18n/scope";

// Reads the language cookie on every request.
export const instant = false;

export default async function LoginLayout({ children }: LayoutProps<"/login">) {
  return <LanguageScope locale={await getLocale()}>{children}</LanguageScope>;
}
