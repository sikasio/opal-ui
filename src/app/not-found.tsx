import Link from "next/link";
import { dictionaries } from "@/lib/i18n/dictionaries";

export default function NotFound() {
  const t = dictionaries.en;
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <span className="num text-6xl font-semibold text-primary">404</span>
        <h1 className="heading-5 text-ink">{t.notFound.title}</h1>
        <p className="body-6 text-muted-foreground">{t.notFound.description}</p>
        <Link
          href="/"
          className="press mt-2 inline-flex h-10 items-center rounded-lg bg-primary px-3 button-sm text-primary-foreground outline-none hover:bg-[#006675] focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t.notFound.back}
        </Link>
      </div>
    </main>
  );
}
