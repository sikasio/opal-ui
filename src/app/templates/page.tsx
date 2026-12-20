import Link from "next/link";
import { ArrowRight, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { REPO_URL } from "@/lib/docs/components";
import { templates } from "@/lib/templates";
import { RiseText } from "@/registry/opal/rise-text";

export const metadata = {
  title: "Dashboard templates",
  alternates: { canonical: "/templates" },
  description: "Full dashboards built with Opal UI components. Open one live or copy its code.",
};

export default function TemplatesPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SmoothScroll />
      <SiteHeader />
      <main id="main" className="mx-auto grid w-full max-w-[90rem] flex-1 gap-10 px-4 pb-16 pt-10 sm:px-6">
        <header className="grid max-w-[680px] gap-3">
          <RiseText text="Templates" className="text-5xl font-semibold tracking-[-0.035em]" />
          <p className="text-lg text-muted-foreground text-pretty">
            Whole dashboards made from Opal components, each with its own layout. Open one live, then copy its folder into your app as a starting point.
          </p>
        </header>
        <ul className="grid gap-6 lg:grid-cols-2">
          {templates.map((t) => (
            <li key={t.slug} className="pane group grid content-start gap-5 overflow-hidden p-3">
              <Link href={t.href} className="block overflow-hidden rounded-[20px] shadow-[inset_0_0_0_1px_var(--op-line)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- static screenshot */}
                <img
                  src={t.image}
                  alt={`${t.title} template screenshot`}
                  className="aspect-[1440/813] w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                />
              </Link>
              <div className="grid gap-3 px-3 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="me-auto text-2xl font-semibold tracking-[-0.02em]">{t.title}</h2>
                  {t.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-well px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">{tag}</span>
                  ))}
                </div>
                <p className="text-muted-foreground">{t.description}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link href={t.href} className="inline-flex h-10 items-center gap-2 rounded-full bg-pill px-4 text-sm font-semibold text-on-pill transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]">
                    Open live
                    <ArrowRight className="size-4" />
                  </Link>
                  <a href={`${REPO_URL}/tree/main/${t.source}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-glass-2 px-4 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--op-line-2)] transition-colors duration-300 hover:bg-glass-3">
                    <GithubLogo className="size-4" />
                    Get the code
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
