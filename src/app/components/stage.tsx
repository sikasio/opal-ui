"use client";

import { useState, type ReactNode } from "react";
import { ArrowCounterClockwise, Code, Eye } from "@phosphor-icons/react";
import { NavPills } from "@/registry/opal/nav-pills";
import { SegmentedControl } from "@/registry/opal/segmented-control";
import { CodeBlock } from "./code-block";
import { PreviewLangProvider, type Lang } from "./preview-lang";

/** Remembered while someone browses, so the next component opens in the same language. */
let lastLang: Lang = "en";

/** One component's showcase: a calm panel with the live preview, or its source. */
export function Stage({ children, files }: { children: ReactNode; files: { name: string; code: string }[] }) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [run, setRun] = useState(0);
  const [lang, setLang] = useState<Lang>(lastLang);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <NavPills
          label="View"
          value={tab}
          onSelect={(v) => setTab(v as "preview" | "code")}
          items={[
            { value: "preview", label: <><Eye className="size-4" weight="bold" />Preview</> },
            { value: "code", label: <><Code className="size-4" weight="bold" />Code</> },
          ]}
        />
        {tab === "preview" && (
          <SegmentedControl<Lang>
            label="Language and direction of the preview"
            value={lang}
            onChange={(v) => {
              lastLang = v;
              setLang(v);
            }}
            segments={[
              { value: "en", label: "English" },
              { value: "ar", label: "العربية" },
            ]}
          />
        )}
      </div>
      {tab === "preview" ? (
        <div className="relative min-w-0 rounded-[24px] bg-glass-2 shadow-[inset_0_0_0_1px_var(--op-line-2)]">
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            aria-label="Replay the animation"
            title="Replay"
            className="absolute end-3 top-3 z-10 grid size-9 place-items-center rounded-full text-faint transition-colors duration-300 hover:bg-well hover:text-ink"
          >
            <ArrowCounterClockwise className="size-4" weight="bold" />
          </button>
          <div key={run} className="grid min-h-[320px] min-w-0 grid-cols-[minmax(0,1fr)] place-items-center p-6 sm:p-12">
            <PreviewLangProvider value={lang}>{children}</PreviewLangProvider>
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {files.map((f) => (
            <CodeBlock key={f.name} title={f.name} code={f.code} />
          ))}
        </div>
      )}
    </div>
  );
}
