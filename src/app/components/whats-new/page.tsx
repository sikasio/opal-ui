import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { releases } from "@/lib/docs/whats-new";
import { RiseText } from "@/registry/opal/rise-text";

export const metadata = {
  title: "What's new",
  description: "New components, tools and improvements in Opal UI, the free and open source React dashboard kit by Sikasio.",
  alternates: { canonical: "/components/whats-new" },
};

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function WhatsNew() {
  return (
    <article className="grid max-w-4xl gap-10 pt-6">
      <header className="grid gap-4">
        <p className="text-sm font-semibold text-primary">Get started</p>
        <RiseText text="What's new" className="text-5xl font-semibold leading-none tracking-[-0.015em]" />
      </header>
      {releases.map((r) => (
        <section key={r.date} className="grid gap-5">
          <div className="grid gap-2">
            <time dateTime={r.date} className="text-sm text-muted-foreground">{day.format(new Date(r.date))}</time>
            <h2 className="text-2xl font-semibold tracking-[-0.005em] text-balance">{r.title}</h2>
            <p className="max-w-[680px] text-muted-foreground text-pretty">{r.intro}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {r.changes.map((c) => (
              <li key={c.title} className="pane flex flex-col gap-2 p-5">
                <h3 className="font-semibold">{c.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{c.text}</p>
                {c.href && (
                  <Link href={c.href} className="group mt-auto inline-flex items-center gap-1.5 self-start pt-2 text-sm font-semibold text-ink">
                    {c.link}
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
