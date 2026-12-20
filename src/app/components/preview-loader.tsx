"use client";

import dynamic from "next/dynamic";

/** The live previews load in the background, so the page shows straight away. */
const Lazy = dynamic(() => import("./previews").then((m) => m.Preview), {
  ssr: false,
  loading: () => <PreviewSkeleton />,
});

export function PreviewSkeleton() {
  return (
    <div className="grid min-h-[280px] place-items-center" aria-hidden>
      <div className="grid w-full max-w-md gap-3">
        <div className="h-10 w-2/3 animate-pulse rounded-full bg-well" />
        <div className="h-24 animate-pulse rounded-[20px] bg-well" />
        <div className="h-10 w-1/2 animate-pulse rounded-full bg-well" />
      </div>
    </div>
  );
}

export function Preview({ slug }: { slug: string }) {
  return <Lazy slug={slug} />;
}
