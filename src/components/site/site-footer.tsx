import Link from "next/link";
import { GithubLogo, LinkedinLogo } from "@phosphor-icons/react/dist/ssr";
import { OpalMark } from "@/components/admin/logo";
import { REPO_URL } from "@/lib/docs/components";

const LINKEDIN = "https://www.linkedin.com/in/mahmoudsayed0/";
const SIKASIO = "https://sikasio.com";

/** Site footer: brand and license, who built it, and the main links. */
export function SiteFooter() {
  const link = "transition-colors duration-300 hover:text-ink";
  return (
    <footer className="mx-auto w-full max-w-[90rem] px-4 pb-8 pt-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line-2 pt-6 text-sm text-muted-foreground">
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          <OpalMark className="size-5" />
          <span>Opal UI, MIT license.</span>
          <span>
            Built by{" "}
            <a href={LINKEDIN} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-current">
              Mahmoud
              <LinkedinLogo className="size-4" weight="fill" />
            </a>{" "}
            at{" "}
            <a href={SIKASIO} target="_blank" rel="noreferrer" className="font-semibold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-current">
              Sikasio
            </a>
            . Source on{" "}
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-current">
              GitHub
              <GithubLogo className="size-4" weight="fill" />
            </a>
            .
          </span>
        </span>
        <span className="flex gap-4">
          <Link href="/components" className={link}>Components</Link>
          <Link href="/templates" className={link}>Templates</Link>
        </span>
      </div>
    </footer>
  );
}
