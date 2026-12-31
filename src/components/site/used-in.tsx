import type { ReactNode } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils";
import { EasyServicesLogo } from "./easy-services-logo";
import { MakeItPrettyLogo } from "./make-it-pretty-logo";

/** The products that ship Opal: each has its logo, one sentence and a link. The second is mirrored. */
export function UsedIn() {
  return (
    <section aria-label="Used in" className="mx-auto grid w-full max-w-[90rem] gap-24 px-4 pb-32 pt-16 sm:px-6 md:gap-28">
      <Product href="https://opal.makeitpretty.app" logo={<MakeItPrettyLogo className="w-[min(76vw,520px)]" />} cta="See what they made with Opal">
        Opal is built into <span className="whitespace-nowrap">Make It Pretty</span>, a free AI design app for Windows and Mac.
      </Product>
      <Product mirrored href="https://mahmoudportfolio.vercel.app" logo={<EasyServicesLogo className="w-[min(84vw,520px)]" />} cta="See the project">
        Opal runs the admin panel of <span className="whitespace-nowrap">Easy Services</span>, a home services marketplace coming to Egypt.
      </Product>
    </section>
  );
}

function Product({ href, logo, cta, mirrored = false, children }: { href: string; logo: ReactNode; cta: string; mirrored?: boolean; children: ReactNode }) {
  return (
    <div className={cn("mx-auto grid w-full max-w-[1120px] items-center gap-10 md:gap-16", mirrored ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]" : "md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]")}>
      <a href={href} target="_blank" rel="noopener" className={cn("block justify-self-center outline-offset-8", mirrored && "md:order-last")}>
        {logo}
      </a>
      <div className="grid justify-items-start gap-5 max-md:justify-items-center max-md:text-center">
        <p className="text-sm font-semibold text-muted-foreground">Used in</p>
        <p className="max-w-[440px] text-3xl font-semibold leading-[1.15] tracking-[-0.015em] text-balance">{children}</p>
        <a href={href} target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-base font-semibold underline decoration-[var(--op-line-2)] underline-offset-[6px] transition-colors duration-300 hover:decoration-current">
          {cta}
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>
    </div>
  );
}
