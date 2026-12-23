import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { MakeItPrettyLogo } from "./make-it-pretty-logo";

/** A product that ships Opal: its logo, one sentence and a link. */
export function UsedIn() {
  return (
    <section aria-label="Used in Make It Pretty" className="mx-auto w-full max-w-[90rem] px-4 pb-32 pt-16 sm:px-6">
      <div className="mx-auto grid max-w-[1120px] items-center gap-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-16">
        <a href="https://opal.makeitpretty.app" target="_blank" rel="noopener" className="block justify-self-center outline-offset-8">
          <MakeItPrettyLogo className="w-[min(76vw,520px)]" />
        </a>
        <div className="grid justify-items-start gap-5 max-md:justify-items-center max-md:text-center">
          <p className="text-sm font-semibold text-muted-foreground">Used in</p>
          <p className="max-w-[440px] text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-balance">Opal is built into <span className="whitespace-nowrap">Make It Pretty</span>, the free AI design app for Windows and Mac.</p>
          <a href="https://opal.makeitpretty.app" target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-base font-semibold underline decoration-[var(--op-line-2)] underline-offset-[6px] transition-colors duration-300 hover:decoration-current">
            See what they made with Opal
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
