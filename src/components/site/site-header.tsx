import { Suspense } from "react";
import Link from "next/link";
import { GithubLogo, Star } from "@phosphor-icons/react/dist/ssr";
import { OpalMark } from "@/components/admin/logo";
import { DocsThemeToggle } from "@/app/components/theme";
import { REPO_URL } from "@/lib/docs/components";
import { formatStars, getStars } from "@/lib/github";
import { SkipLink } from "./skip-link";
import { SiteNav } from "./site-nav";
import { SiteSearch } from "./site-search";

/**
 * Floating top bar of the public site: logo, links, global search (⌘K),
 * GitHub with its star count, and the theme switch.
 */
export function SiteHeader() {
  return (
    <>
      <SkipLink />
      <header className="sticky top-0 z-40 px-2 pt-3 sm:px-4">
        <div className="mx-auto flex w-full max-w-[90rem] items-center gap-2 rounded-full bg-glass-2 p-1.5 shadow-[inset_0_0_0_1px_var(--op-line-2),0_18px_40px_-30px_rgba(29,27,46,.55)] backdrop-blur-[18px] sm:gap-4">
          <Link href="/" className="inline-flex flex-none items-center gap-2 rounded-full py-1 pe-1 ps-1 sm:pe-2 sm:ps-2" aria-label="Opal UI home">
            <OpalMark className="size-8" />
            <b className="text-base font-bold tracking-[-0.005em] max-sm:hidden">Opal UI</b>
          </Link>
          <SiteNav />
          <div className="ms-auto flex min-w-0 flex-1 items-center justify-end gap-1.5">
            <SiteSearch />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Opal UI on GitHub"
              className="inline-flex h-10 flex-none items-center gap-2 rounded-full bg-well px-3.5 text-sm font-semibold transition-colors duration-300 hover:bg-glass-3 max-sm:hidden"
            >
              <GithubLogo className="size-[18px]" weight="fill" />
              <Suspense fallback={<span>GitHub</span>}>
                <StarCount />
              </Suspense>
            </a>
            <DocsThemeToggle />
          </div>
        </div>
      </header>
    </>
  );
}

async function StarCount() {
  const stars = await getStars();
  if (stars === null) return <span>GitHub</span>;
  return (
    <span className="inline-flex items-center gap-1 tabular-nums">
      <Star className="size-3.5 text-[#e8b84a]" weight="fill" />
      {formatStars(stars)}
    </span>
  );
}
