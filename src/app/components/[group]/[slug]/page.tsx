import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowsLeftRight, ArrowUpRight, Lock, CaretRight, Check, X } from "@phosphor-icons/react/dist/ssr";
import { librariesFor } from "@/lib/docs/libraries";
import { docPath, docs, groupFromSlug, groupSlug, REGISTRY_URL, REPO_URL } from "@/lib/docs/components";
import { badgeFor } from "@/lib/docs/badges";
import { dosAndDonts, rtlNote } from "@/lib/ai/content";
import { LibraryLogo } from "@/components/site/library-logo";
import { SITE_URL, author, jsonLd, publisher } from "@/lib/site";
import { CodeBlock } from "../../code-block";
import { Preview } from "../../preview-loader";
import { Stage } from "../../stage";
import { RiseText } from "@/registry/opal/rise-text";
import { ContributeLinks } from "../../contribute-links";

/** Guide text with its `code` parts set as code. */
function GuideText({ text }: { text: string }) {
  return text.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} dir="ltr" className="rounded-md bg-well px-1.5 py-0.5 font-mono text-[0.85em] text-ink">{part}</code>
    ) : (
      part
    ),
  );
}

interface RegistryItem {
  name: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: { path: string }[];
}

/** The registry item and its source files. Cached: they only change when the code does. */
async function loadSource(slug: string) {
  "use cache";
  const raw = await readFile(path.join(process.cwd(), "registry.json"), "utf8");
  const reg = (JSON.parse(raw).items as RegistryItem[]).find(
    (i) => i.name === slug,
  );
  if (!reg) return null;
  const files = await Promise.all(
    reg.files.map(async (f) => ({
      path: f.path,
      name: path.basename(f.path),
      code: await readFile(path.join(process.cwd(), f.path), "utf8"),
    })),
  );
  return { deps: reg.dependencies ?? [], files };
}

// The whole site reads the theme cookie, so pages render per request.
export const instant = false;

export function generateStaticParams() {
  return docs.map((d) => ({ group: groupSlug(d.group), slug: d.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/components/[group]/[slug]">) {
  const { group, slug } = await params;
  const d = docs.find((x) => x.slug === slug && groupSlug(x.group) === group);
  if (!d) return {};
  const title = `React ${d.title} Component`;
  const description = `${d.description} Free and open source from Opal UI by Sikasio. Copy it into your project with the shadcn CLI.`;
  const url = docPath(d);
  return { title, description, alternates: { canonical: url }, openGraph: { title: `${title} | Opal UI`, description, url, type: "article" }, twitter: { title: `${title} | Opal UI`, description } };
}

export default async function ComponentPage({
  params,
}: PageProps<"/components/[group]/[slug]">) {
  const { group, slug } = await params;
  const d = groupFromSlug(group) ? docs.find((x) => x.slug === slug && groupSlug(x.group) === group) : undefined;
  const src = d ? await loadSource(slug) : null;
  if (!d || !src) notFound();
  const { deps, files } = src;
  const badge = badgeFor(d);
  const { dos, donts } = dosAndDonts(slug);
  const rtl = rtlNote(slug);
  const i = docs.indexOf(d);
  const prev = docs[i - 1];
  const next = docs[i + 1];
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_200px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: `React ${d.title} Component`,
          description: d.description,
          url: `${SITE_URL}${docPath(d)}`,
          isPartOf: { "@type": "SoftwareSourceCode", name: "Opal UI", url: SITE_URL, codeRepository: REPO_URL },
          about: d.title,
          proficiencyLevel: "Beginner",
          publisher,
          author,
        })}
      />
      <article className="grid min-w-0 gap-10 pb-8 pt-6">
        <header className="grid gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-sm text-muted-foreground"
          >
            <Link href="/components/browse" className="hover:text-ink">
              Components
            </Link>
            <CaretRight className="size-3.5" />
            <Link href={`/components/${group}`} className="hover:text-ink">
              {d.group}
            </Link>
            <CaretRight className="size-3.5" />
            <span className="text-ink">{d.title}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            <RiseText key={slug} as="h1" by="word" text={d.title} className="text-4xl font-semibold tracking-[-0.015em]" />
            {badge && <span className={badge === "New" ? "rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-primary" : "rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-semibold text-info"}>{badge}</span>}
          </div>
          <p className="max-w-[680px] text-lg text-muted-foreground text-pretty">
            {d.description}
          </p>
        </header>

        <section id="preview" aria-label="Preview" className="scroll-mt-24">
          <Stage files={files}>
            <Preview slug={slug} />
          </Stage>
        </section>

        <section
          id="installation"
          className="grid max-w-3xl scroll-mt-24 gap-5"
        >
          <h2 className="text-2xl font-semibold tracking-[-0.005em]">
            Installation
          </h2>
          <ol className="grid gap-6">
            {[
              {
                title: "Add the Opal theme (once per project)",
                code: `npx shadcn@latest add ${REGISTRY_URL}/opal-theme.json`,
              },
              {
                title: `Add ${d.title.toLowerCase()}`,
                code: `npx shadcn@latest add ${REGISTRY_URL}/${slug}.json`,
              },
            ].map((step, n) => (
              <li
                key={n}
                className="grid grid-cols-[32px_minmax(0,1fr)] gap-x-4 gap-y-2"
              >
                <span className="grid size-8 place-items-center rounded-full bg-pill text-sm font-semibold text-on-pill">
                  {n + 1}
                </span>
                <p className="self-center font-semibold">{step.title}</p>
                <div className="col-start-2">
                  <CodeBlock title="terminal" code={step.code} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        {rtl && (
          <section id="right-to-left" className="grid max-w-3xl scroll-mt-24 gap-4">
            <h2 className="text-2xl font-semibold tracking-[-0.005em]">Right to left</h2>
            <div className="pane grid gap-3 p-5">
              <span className={`inline-flex items-center gap-1.5 justify-self-start rounded-full px-2.5 py-1 text-xs font-semibold ${rtl.kind === "flips" ? "bg-brand-soft text-accent-foreground" : "bg-info-soft text-info"}`}>
                {rtl.kind === "flips" ? <ArrowsLeftRight className="size-3.5" weight="bold" /> : <Lock className="size-3.5" weight="bold" />}
                {{ flips: "Flips", stays: "Stays", same: "Same in both" }[rtl.kind]}
              </span>
              <p className="text-ink text-pretty"><GuideText text={rtl.what} /></p>
              <p className="text-sm leading-relaxed text-muted-foreground text-pretty"><GuideText text={rtl.todo} /></p>
              <Link href="/components/right-to-left" className="justify-self-start pt-1 text-sm font-semibold text-ink underline underline-offset-4">
                Read the right to left guide
              </Link>
            </div>
          </section>
        )}

        <section id="do-and-dont" className="grid max-w-3xl scroll-mt-24 gap-4">
          <h2 className="text-2xl font-semibold tracking-[-0.005em]">Do and don&apos;t</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: "Do", lines: dos, Mark: Check, mark: "bg-success-soft text-success" },
              { title: "Don't", lines: donts, Mark: X, mark: "bg-danger-soft text-danger" },
            ].map(({ title, lines, Mark, mark }) => (
              <div key={title} className="pane grid content-start gap-4 p-5">
                <h3 className="flex items-center gap-2.5 font-semibold">
                  <span className={`grid size-7 place-items-center rounded-full ${mark}`}>
                    <Mark className="size-4" weight="bold" />
                  </span>
                  {title}
                </h3>
                <ul className="grid gap-3 text-sm leading-relaxed text-muted-foreground">
                  {lines.map((l) => (
                    <li key={l} className="text-pretty">
                      <GuideText text={l} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {d.updates?.length ? (
          <section id="changes" className="grid max-w-3xl scroll-mt-24 gap-4">
            <h2 className="text-2xl font-semibold tracking-[-0.005em]">Changes</h2>
            <ol className="grid gap-2">
              {d.updates.map((u) => (
                <li key={u.date + u.note} className="flex gap-4 text-sm">
                  <time dateTime={u.date} className="num w-24 flex-none text-faint">{u.date}</time>
                  <span className="text-muted-foreground">{u.note}</span>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <section id="built-with" className="grid max-w-3xl scroll-mt-24 gap-4">
          <div className="grid gap-1">
            <h2 className="text-2xl font-semibold tracking-[-0.005em]">Built with</h2>
            <p className="text-muted-foreground">The open source libraries under this component. Thank you to their authors.</p>
          </div>
          <ul className="pane grid gap-0.5 p-1.5">
            {librariesFor(deps).map((lib) => (
              <li key={lib.name}>
                <a
                  href={lib.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-3.5 rounded-[18px] px-3 py-2.5 transition-colors duration-300 hover:bg-glass-2"
                >
                  <span className="well grid size-9 flex-none place-items-center rounded-[12px] text-ink">
                    <LibraryLogo name={lib.name} />
                  </span>
                  <span className="grid min-w-0 flex-1 sm:grid-cols-[9rem_1fr] sm:items-center sm:gap-4">
                    <b className="font-semibold">{lib.name}</b>
                    <span className="truncate text-sm text-muted-foreground">{lib.role}</span>
                  </span>
                  <span className="hidden text-xs font-semibold text-faint sm:inline">{lib.auto ? "Installs with it" : "In your project"}</span>
                  <ArrowUpRight className="size-4 flex-none text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="More components" className="grid gap-3 sm:grid-cols-2">
          {[
            prev && { d: prev, dir: "Previous" as const },
            next && { d: next, dir: "Next" as const },
          ].map((x, k) => {
            if (!x) return <span key={k} className="max-sm:hidden" />;
            const isNext = x.dir === "Next";
            return (
              <Link
                key={k}
                href={docPath(x.d)}
                className={`group grid gap-0.5 rounded-[18px] p-4 shadow-[inset_0_0_0_1px_var(--op-line-2)] transition-colors duration-300 hover:bg-glass-2 ${isNext ? "text-end sm:col-start-2" : ""}`}
              >
                <span className="text-xs font-semibold text-faint">
                  {x.dir}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${isNext ? "justify-end" : ""}`}
                >
                  {!isNext && (
                    <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                  )}
                  {x.d.title}
                  {isNext && (
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  )}
                </span>
              </Link>
            );
          })}
        </nav>
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-[100px] pt-6">
          <ContributeLinks
            issueUrl={`${REPO_URL}/issues/new?labels=bug&title=${encodeURIComponent(`[${slug}] `)}`}
            featureUrl={`${REPO_URL}/issues/new?labels=enhancement&title=${encodeURIComponent(`[${slug}] Feature request: `)}`}
            editUrl={`${REPO_URL}/edit/main/${files[0]?.path ?? "registry.json"}`}
          />
        </div>
      </aside>
    </div>
  );
}
