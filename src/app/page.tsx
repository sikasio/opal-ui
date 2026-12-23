import Link from "next/link";
import { BRAND, SITE_URL, author, jsonLd, publisher } from "@/lib/site";
import { ArrowRight, ArrowUpRight, CaretDown, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { OpalMark } from "@/components/admin/logo";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { Bento, HeroLogo, PalettePicker, Reveal, TaglineReveal } from "@/components/site/landing-client";
import { CodeBlock } from "@/app/components/code-block";
import { CopyButton } from "@/app/components/copy-button";
import { docPath, docs, REGISTRY_URL, REPO_URL } from "@/lib/docs/components";
import { releases } from "@/lib/docs/whats-new";
import { palettes } from "@/lib/prefs";
import { templates } from "@/lib/templates";
import { RiseText } from "@/registry/opal/rise-text";

export const metadata = {
  title: { absolute: "Opal UI by Sikasio: React dashboard components for CRM and admin apps" },
  description:
    "Opal UI by Sikasio is a free, open source kit of React components for CRM and admin dashboards: KPI tiles, charts, data tables, a pipeline board, toasts, drawers and flow diagrams. Copy them in with the shadcn CLI.",
  alternates: { canonical: "/" },
};

const siteLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareSourceCode",
      name: "Opal UI",
      alternateName: "Opal UI by Sikasio",
      description: "Free, open source React components for CRM and admin dashboards, installed with the shadcn CLI.",
      url: SITE_URL,
      codeRepository: "https://github.com/sikasio/opal-ui",
      programmingLanguage: ["TypeScript", "React"],
      runtimePlatform: "React 19, Tailwind CSS 4",
      license: "https://opensource.org/licenses/MIT",
      isAccessibleForFree: true,
      keywords: "React components, shadcn registry, dashboard, CRM, admin, Tailwind CSS, RTL",
      publisher,
      author,
    },
    { "@type": "WebSite", name: BRAND, url: SITE_URL, publisher },
  ],
};

const install = `npx shadcn@latest add ${REGISTRY_URL}/kpi-tile.json`;

const steps = [
  { title: "Set up shadcn", text: "Any React project with Tailwind CSS 4.", code: "npx shadcn@latest init" },
  { title: "Add the Opal theme", text: "Tokens, palettes, light and dark.", code: `npx shadcn@latest add ${REGISTRY_URL}/opal-theme.json` },
  { title: "Add a component", text: "It lands in your project as a file you own.", code: `npx shadcn@latest add ${REGISTRY_URL}/pipeline-board.json` },
];

const faqs = [
  { q: "Is Opal UI free?", a: "Yes. It is open source under the MIT license, so you can use it in personal and commercial projects." },
  { q: "What do I need to use it?", a: "React 19, Tailwind CSS 4 and the shadcn CLI. Components install with one command and bring their own dependencies (Motion, Phosphor icons)." },
  { q: "Does it only work with Next.js?", a: "No. The components are plain React with no Next.js imports, so Vite and other React setups work too." },
  { q: "Can I change the colours?", a: "Every colour is a CSS variable. Pick one of the six palettes with data-palette on the html tag, or copy a palette block and make your own." },
  { q: "Does it support right to left languages?", a: "Yes. The kit was built and tested in Arabic and English, so layouts, charts and animations flip correctly." },
  { q: "How do I update a component later?", a: "Run the same add command again. The code lives in your project, so you decide what to keep from the new version." },
];

/** Swiss style section label: number, rule, name. */
function Label({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
      <span className="tabular-nums text-ink">{n}</span>
      <span className="h-px w-10 bg-[var(--op-line-2)]" aria-hidden />
      {children}
    </p>
  );
}

export default function Landing() {
  const meta = [
    ["Opal UI", "Dashboard kit"],
    [`${docs.length} components`, `${templates.length} templates`],
    ["React 19", "Tailwind CSS 4"],
    ["MIT license", "Free and open source"],
  ];
  const stats = [
    { value: String(docs.length), label: "Components" },
    { value: String(templates.length), label: "Templates" },
    { value: String(palettes.length), label: "Palettes" },
    { value: "2", label: "Themes" },
    { value: "2", label: "Directions, LTR and RTL" },
  ];
  return (
    <div className="flex min-h-dvh flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(siteLd)} />
      <SmoothScroll />
      <SiteHeader />
      <main id="main" className="flex-1">
        {/* Hero: asymmetric Swiss grid. Word flush left, the opal ring floating at the right edge. */}
        <section className="relative isolate -mt-[68px] flex min-h-[min(100svh,1000px)] flex-col overflow-hidden pt-[68px]">
          <HeroLogo />
          <div className="relative mx-auto flex w-full max-w-[90rem] flex-1 flex-col px-4 pb-12 pt-10 sm:px-6">
            <Reveal now className="grid grid-cols-2 gap-y-4 border-t border-[var(--op-line-2)] sm:grid-cols-4">
              {meta.map(([a, b]) => (
                <div key={a} className="grid gap-0.5 pt-3 text-xs uppercase tracking-[0.14em]">
                  <span className="font-semibold">{a}</span>
                  <span className="text-muted-foreground">{b}</span>
                </div>
              ))}
            </Reveal>
            <div className="mt-auto grid gap-4 pt-[min(52vw,300px)] lg:pt-24">
              <Reveal now delay={0.15}>
                <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  <span className="h-px w-10 bg-[var(--op-line-2)]" aria-hidden />
                  Opal UI, free and open source
                </p>
                <Link href="/components/whats-new" className="group mt-4 inline-flex max-w-full items-center gap-2.5 rounded-full bg-glass-2 py-1.5 pe-4 ps-1.5 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--op-line-2)] backdrop-blur-md transition-colors duration-300 hover:bg-glass-3">
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs text-primary">New</span>
                  <span className="truncate">{releases[0].title}</span>
                  <ArrowRight className="size-4 flex-none transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100" />
                </Link>
              </Reveal>
              <h1 aria-label="Dashboard components, softly animated." className="grid text-[clamp(2.75rem,8.4vw,8rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
                <RiseText as="span" text="Dashboard components," delay={0.2} className="block" />
                <RiseText as="span" text="softly animated." delay={0.45} letterClassName="op-iridescent" className="block" />
              </h1>
              <div className="mt-6 grid gap-6 border-t border-[var(--op-line-2)] pt-6 lg:grid-cols-12 lg:items-start">
                <Reveal now delay={0.55} className="lg:col-span-4">
                  <p className="max-w-[380px] text-muted-foreground text-pretty">
                    KPI tiles, charts, a pipeline board, notifications and whole templates, made of glass and soft motion. Copy any piece into your React project with one command.
                  </p>
                </Reveal>
                <Reveal now delay={0.65} className="grid min-w-0 gap-3 lg:col-span-5 lg:col-start-6">
                  <div className="flex flex-wrap gap-3">
                    <Link href="/components" className="inline-flex h-11 items-center gap-2 rounded-full bg-pill px-5 text-base font-semibold text-on-pill transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] active:scale-[0.98]">
                      Browse components
                      <ArrowRight className="size-4" />
                    </Link>
                    <Link href="/templates" className="inline-flex h-11 items-center gap-2 rounded-full bg-glass-2 px-5 text-base font-semibold shadow-[inset_0_0_0_1px_var(--op-line-2)] backdrop-blur-md transition-colors duration-300 hover:bg-glass-3">
                      Templates
                    </Link>
                  </div>
                  <div className="flex w-full min-w-0 max-w-[460px] items-center gap-2 rounded-full bg-[#16151f] py-1.5 pe-1.5 ps-4 text-[#e8e6f3]">
                    <span className="text-white/40">$</span>
                    <code className="min-w-0 flex-1 truncate font-mono text-[13px]">{install}</code>
                    <CopyButton text={install} className="text-white/60 hover:bg-white/10 hover:text-white" />
                  </div>
                </Reveal>
                <Reveal now delay={0.75} className="hidden lg:col-span-2 lg:col-start-11 lg:block">
                  <p className="text-end text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    Scroll
                    <span className="mt-2 block text-ink">↓</span>
                  </p>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* Numbers */}
        <section aria-label="Opal UI in numbers" className="mx-auto w-full max-w-[90rem] px-4 py-16 sm:px-6">
          <Reveal>
            <dl className="grid grid-cols-2 border-y border-[var(--op-line-2)] sm:grid-cols-5">
              {stats.map((s, i) => (
                <div key={s.label} className={`grid gap-1 py-7 sm:px-5 ${i ? "sm:border-s sm:border-[var(--op-line-2)]" : ""} ${i > 1 ? "max-sm:border-t max-sm:border-[var(--op-line-2)]" : ""} ${i === stats.length - 1 ? "max-sm:col-span-2" : ""}`}>
                  <dd className="text-5xl font-semibold tracking-[-0.04em] tabular-nums">{s.value}</dd>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{s.label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.08}>
            <a href="https://opal.makeitpretty.app" target="_blank" rel="noopener" className="group flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--op-line-2)] py-6 outline-none focus-visible:ring-2 focus-visible:ring-[var(--op-primary)] sm:px-5">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground max-sm:w-full">Used in</span>
              <span className="text-2xl font-semibold tracking-[-0.03em]">Make It Pretty</span>
              <span className="text-pretty text-muted-foreground max-sm:order-last max-sm:w-full">Opal is a built-in kit in this design app for Windows and Mac.</span>
              <span className="ms-auto inline-flex items-center gap-1.5 text-sm font-semibold">
                See the demo
                <ArrowUpRight className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </a>
          </Reveal>
        </section>

        {/* Components, live */}
        <section className="mx-auto grid w-full max-w-[90rem] gap-10 px-4 pb-28 pt-8 sm:px-6">
          <Reveal className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="grid gap-4 lg:col-span-7">
              <Label n="01">Components</Label>
              <h2 className="text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-balance">Live, not screenshots.</h2>
            </div>
            <p className="text-lg text-muted-foreground lg:col-span-4 lg:col-start-9">Every block is the real component. Hover the chart, drag a deal, switch the theme.</p>
          </Reveal>
          <Bento />

          {/* Index of every component */}
          <Reveal className="grid gap-4 pt-6">
            <div className="flex items-end justify-between gap-4 border-b border-[var(--op-line-2)] pb-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Index</h3>
              <Link href="/components" className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline">
                All {docs.length} components
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
              {docs.map((d, i) => (
                <li key={d.slug}>
                  <Link href={docPath(d)} className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-2 border-b border-[var(--op-line)] py-3.5">
                    <span className="text-xs font-semibold tabular-nums text-faint">{String(i + 1).padStart(2, "0")}</span>
                    <span className="truncate font-semibold transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1">{d.title}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      {d.group}
                      <ArrowUpRight className="size-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>

        {/* Templates */}
        <section className="mx-auto grid w-full max-w-[90rem] gap-10 px-4 pb-28 sm:px-6">
          <Reveal className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="grid gap-4 lg:col-span-7">
              <Label n="02">Templates</Label>
              <h2 className="text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-balance">Whole dashboards, ready to copy.</h2>
            </div>
            <Link href="/templates" className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline lg:col-span-3 lg:col-start-10 lg:justify-self-end">
              All templates
              <ArrowRight className="size-4" />
            </Link>
          </Reveal>
          <div className="grid gap-5 lg:grid-cols-2">
            {templates.map((t, i) => (
              <Reveal key={t.slug} delay={i * 0.08}>
                <Link href={t.href} className="pane group grid gap-4 overflow-hidden p-3">
                  <span className="block overflow-hidden rounded-[20px] shadow-[inset_0_0_0_1px_var(--op-line)]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- static screenshot */}
                    <img src={t.image} alt={`${t.title} template`} className="aspect-[1440/813] w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]" />
                  </span>
                  <span className="flex items-center justify-between gap-3 px-3 pb-2">
                    <span className="grid gap-0.5">
                      <b className="text-lg font-semibold">{t.title}</b>
                      <span className="text-sm text-muted-foreground">{t.tags.join(", ")}</span>
                    </span>
                    <ArrowRight className="size-5 text-faint transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Install */}
        <section className="mx-auto grid w-full max-w-[90rem] gap-10 px-4 pb-28 sm:px-6">
          <Reveal className="grid gap-4">
            <Label n="03">Install</Label>
            <h2 className="text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-balance">Three commands. Then it is yours.</h2>
          </Reveal>
          <div className="grid gap-4 lg:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08} className="grid min-w-0 content-start gap-4 border-t border-[var(--op-line-2)] pt-5">
                <span className="text-6xl font-semibold leading-none tracking-[-0.05em] text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="text-muted-foreground">{s.text}</p>
                </div>
                <CodeBlock title="terminal" code={s.code} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Palettes */}
        <section className="mx-auto grid w-full max-w-[90rem] gap-10 px-4 pb-28 sm:px-6 lg:grid-cols-12 lg:items-center">
          <Reveal className="grid gap-4 lg:col-span-5">
            <Label n="04">Palettes</Label>
            <h2 className="text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-balance">Six palettes. One attribute.</h2>
            <p className="text-lg text-muted-foreground">
              Pick one and this whole page changes. In your app it is <code className="font-mono text-base">data-palette</code> on the html tag, and every colour is a token you can edit.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <PalettePicker />
          </Reveal>
        </section>

        <section className="px-4 pb-28 sm:px-6">
          <TaglineReveal text="Your admin panel should feel as good as the product you sell." />
        </section>

        {/* FAQ */}
        <section className="mx-auto grid w-full max-w-[90rem] gap-10 px-4 pb-28 sm:px-6 lg:grid-cols-12">
          <Reveal className="grid content-start gap-4 lg:col-span-4">
            <Label n="05">Questions</Label>
            <h2 className="text-5xl font-semibold leading-[0.95] tracking-[-0.04em]">Good to know.</h2>
          </Reveal>
          <div className="grid border-t border-[var(--op-line-2)] lg:col-span-7 lg:col-start-6">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.04}>
                <details className="group border-b border-[var(--op-line-2)] [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[var(--op-primary)]">
                    {f.q}
                    <CaretDown className="size-4 flex-none transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <p className="pb-5 text-muted-foreground text-pretty">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Closing */}
        <section className="mx-auto w-full max-w-[90rem] px-4 pb-12 sm:px-6">
          <Reveal className="relative isolate grid min-h-[480px] overflow-hidden rounded-[36px] bg-[var(--op-dock)] px-6 py-14 text-[var(--op-on-dock)] sm:px-12 lg:grid-cols-12 lg:items-center">
            <OpalMark className="pointer-events-none absolute -bottom-[30%] -end-[18%] -z-10 size-[min(110vw,620px)] opacity-95 max-lg:-bottom-[45%] max-lg:-end-[40%]" />
            <div className="grid content-start gap-8 lg:col-span-7">
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--op-on-dock)]/60">
                <span className="tabular-nums text-[var(--op-on-dock)]">06</span>
                <span className="h-px w-10 bg-white/25" aria-hidden />
                Start
              </p>
              <h2 className="max-w-[640px] text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-balance sm:text-6xl">Build the dashboard your team will enjoy.</h2>
              <div className="flex flex-wrap gap-3">
                <Link href="/components" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-base font-semibold text-[#1d1b2e] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] active:scale-[0.98]">
                  Get started
                  <ArrowRight className="size-4" />
                </Link>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-base font-semibold shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)] backdrop-blur-md transition-colors duration-300 hover:bg-white/15">
                  <GithubLogo className="size-4" weight="fill" />
                  Star on GitHub
                </a>
              </div>
              <div className="grid max-w-[520px] grid-cols-3 border-t border-white/15 pt-4 text-xs uppercase tracking-[0.14em]">
                <span><b className="block font-semibold">{docs.length}</b><span className="text-[var(--op-on-dock)]/60">Components</span></span>
                <span><b className="block font-semibold">{templates.length}</b><span className="text-[var(--op-on-dock)]/60">Templates</span></span>
                <span><b className="block font-semibold">MIT</b><span className="text-[var(--op-on-dock)]/60">License</span></span>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
