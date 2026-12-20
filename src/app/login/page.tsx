import { getI18n } from "@/lib/i18n/server";
import { LoginForm } from "./login-form";

// Reads the language cookie (and later the admin session) on every request.
export const instant = false;

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.login.title, robots: { index: false, follow: false } };
}

export default function LoginPage() {
  return <LoginForm />;
}
