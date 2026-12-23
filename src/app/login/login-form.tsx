"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { LanguageSwitch } from "@/components/admin/language-switch";
import { Logo } from "@/components/admin/logo";
import { useI18n } from "@/lib/i18n/client";

const inputClass =
  "h-12 w-full rounded-[14px] border-0 bg-glass-2 px-4 text-[15px] shadow-[inset_0_0_0_1px_var(--op-line-2)] outline-none transition-shadow placeholder:text-faint focus:shadow-[inset_0_0_0_1.5px_var(--op-text)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--op-down)]";

export function LoginForm() {
  const { t } = useI18n();
  const d = t.login;
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : d.errEmail,
      password: password.length > 0 ? undefined : d.errPassword,
    };
    setErrors(next);
    if (!next.email && !next.password) router.push("/dashboard");
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main id="main" className="flex flex-col px-6 py-8 sm:px-12">
        <div className="pane flex flex-1 flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo className="size-8" />
          <LanguageSwitch />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 py-12">
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.025em]">{d.title}</h1>
            <p className="body-6 text-muted-foreground">{d.subtitle}</p>
          </div>

          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="title-4 text-ink">{d.email}</label>
              <input
                id="email"
                type="email"
                dir="ltr"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={d.emailPlaceholder}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={inputClass}
              />
              {errors.email && <p id="email-error" className="caption-2 text-danger">{errors.email}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="title-4 text-ink">{d.password}</label>
              <input
                id="password"
                type="password"
                dir="ltr"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? "password-error" : undefined}
                className={inputClass}
              />
              {errors.password && <p id="password-error" className="caption-2 text-danger">{errors.password}</p>}
            </div>
            <Button type="submit" size="lg" className="mt-2 w-full">
              {d.submit}
            </Button>
          </form>

          <div className="flex items-center gap-3 caption-5 text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {d.or}
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button variant="outline" size="lg" className="w-full" onClick={() => router.push("/dashboard")}>
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
              <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
              <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
              <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8z" />
              <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
            </svg>
            {d.google}
          </Button>

          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 caption-2 text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-success" />
              {d.mfa}
            </p>
            <p className="caption-5 rounded-[14px] bg-warning-soft px-3 py-2 text-warning">{d.previewNote}</p>
          </div>
        </div>
        </div>
      </main>

      <aside className="hidden p-3 lg:block">
        <div className="ocean flex h-full flex-col justify-end gap-6 rounded-[28px] p-12">
          <div className="grid grid-cols-3 gap-3" aria-hidden>
            {[
              ["148", "bg-white/10"],
              ["92%", "bg-mint text-[#14202a]"],
              ["11", "bg-white/10"],
            ].map(([v, c], i) => (
              <div key={i} className={`flex h-24 items-end rounded-2xl p-4 ${c}`}>
                <span className="num heading-5">{v}</span>
              </div>
            ))}
          </div>
          <p className="heading-5 max-w-md">{d.side}</p>
        </div>
      </aside>
    </div>
  );
}
