"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { palettes } from "@/lib/prefs";
import { SegmentedControl } from "@/registry/opal/segmented-control";
import { sweepPage } from "@/registry/opal/sweep";
import { CodeBlock } from "./code-block";
import type { PreviewProps, Say } from "./preview-lang";

const looks = {
  opal: ["#9d8bff", "#ff94bd", "#ffc873", "#6fd9c0", "#74bdff"],
  ocean: ["#0a1a5c", "#1b4dff", "#5fa0ff", "#9cc4ff", "#38c6d9"],
  dusk: ["#ff9d5c", "#ff5d7a", "#c04ad0", "#5b48d6", "#ff7fa8"],
  ink: ["#14202a", "#5f6d78", "#a9b3bb", "#38444e", "#7d8992"],
} as const;

type Origin = "pointer" | "center" | "top" | "bottom" | "start" | "end";

/** `preset` is where the slider starts in each style; `base` is the component's own default. */
const sliders = [
  { key: "gravity", label: ["Gravity", "الجاذبية"], min: 0, max: 1, step: 0.05, unit: "", base: 0, preset: { calm: 0, gravity: 0.7 } },
  { key: "particles", label: ["Particles", "الجزيئات"], min: 0, max: 240, step: 5, unit: "", base: 0, preset: { calm: 0, gravity: 90 } },
  { key: "gather", label: ["Pull time", "زمن السحب"], min: 0.2, max: 2, step: 0.1, unit: "s", base: 0.9, preset: { calm: 0.9, gravity: 0.9 } },
  { key: "duration", label: ["Duration", "المدة"], min: 1, max: 6, step: 0.1, unit: "s", base: 3, preset: { calm: 3, gravity: 3.4 } },
  { key: "lens", label: ["Swell", "الانتفاخ"], min: 0, max: 1, step: 0.05, unit: "", base: 0.5, preset: { calm: 0.35, gravity: 0.6 } },
  { key: "softness", label: ["Soft focus", "النعومة"], min: 0, max: 30, step: 1, unit: "px", base: 10, preset: { calm: 6, gravity: 11 } },
  { key: "band", label: ["Light", "الضوء"], min: 0, max: 240, step: 5, unit: "px", base: 90, preset: { calm: 80, gravity: 100 } },
  { key: "shine", label: ["Crest", "القمة"], min: 0, max: 1, step: 0.05, unit: "", base: 0.6, preset: { calm: 0.5, gravity: 0.65 } },
  { key: "edge", label: ["Edge glow", "توهج الحواف"], min: 0, max: 1, step: 0.05, unit: "", base: 0.7, preset: { calm: 0.4, gravity: 0.8 } },
  { key: "wobble", label: ["Bulge", "التموج"], min: 0, max: 40, step: 1, unit: "px", base: 14, preset: { calm: 12, gravity: 16 } },
  { key: "waves", label: ["Bulges", "عدد التموجات"], min: 1, max: 8, step: 1, unit: "", base: 2, preset: { calm: 2, gravity: 2 } },
] as const;

type Style = "calm" | "gravity";
type Values = Record<(typeof sliders)[number]["key"], number>;
const preset = (style: Style) => Object.fromEntries(sliders.map((s) => [s.key, s.preset[style]])) as Values;

const lookNames: Record<keyof typeof looks, [string, string]> = { opal: ["Opal", "أوبال"], ocean: ["Ocean", "محيط"], dusk: ["Dusk", "غروب"], ink: ["Ink", "حبر"] };

const say = (t: Say, words: readonly [string, string]) => t(words[0], words[1]);

/** Just a button: press it and watch the page. */
export function SweepPreview({ t }: PreviewProps) {
  const uid = useId();
  const [values, setValues] = useState<Values>(preset("gravity"));
  const [colors, setColors] = useState<string[]>([...looks.opal]);
  const [origin, setOrigin] = useState<Origin>("pointer");
  const look = Object.entries(looks).find(([, c]) => c.join() === colors.join())?.[0] ?? "";
  const changed = sliders.filter((s) => values[s.key] !== s.base && (s.key !== "gather" || values.gravity > 0 || values.particles > 0));
  const style: Style | "" = (["calm", "gravity"] as const).find((k) => sliders.every((s) => values[s.key] === s.preset[k])) ?? "";
  const code = [
    'import { sweepPage } from "@/components/ui/sweep";',
    "",
    "<Button",
    "  onClick={() =>",
    "    sweepPage(() => setLanguage(next), {",
    ...(origin === "pointer" ? [] : [`      origin: "${origin}",`]),
    `      colors: ${JSON.stringify(colors).replaceAll(",", ", ")},`,
    ...changed.map((s) => `      ${s.key}: ${values[s.key]},`),
    "    })",
    "  }",
    ">",
  ].join("\n");

  // Tries the next palette on the whole page. It is not saved, so a reload brings yours back.
  const page = () =>
    sweepPage(
      () => {
        const root = document.documentElement;
        const at = palettes.findIndex((p) => p === root.dataset.palette);
        root.dataset.palette = palettes[(at + 1) % palettes.length];
      },
      { ...values, colors, origin },
    );

  return (
    <div className="grid w-full max-w-3xl gap-6">
      <div className="grid min-h-[260px] place-items-center">
        <Button size="lg" className="h-14 px-8 text-base" onClick={page}>{t("Play the sweep", "شغّل الموجة")}</Button>
      </div>
      <div className="pane grid gap-6 p-5">
        <div className="flex items-end justify-between gap-4">
        <div className="grid min-w-0 gap-1.5">
          <span className="text-xs font-semibold text-muted-foreground">{t("Style", "الأسلوب")}</span>
          <SegmentedControl size="sm" label={t("Style", "الأسلوب")} value={style} onChange={(v) => v && setValues(preset(v))} segments={[{ value: "calm", label: t("Calm", "هادئ") }, { value: "gravity", label: t("Gravity", "جاذبية") }]} />
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setValues(preset("gravity"));
            setColors([...looks.opal]);
            setOrigin("pointer");
          }}
        >
          {t("Reset", "إعادة ضبط")}
        </Button>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="grid min-w-0 gap-1.5">
            <span className="text-xs font-semibold text-muted-foreground">{t("Colours", "الألوان")}</span>
            <SegmentedControl size="sm" label={t("Colours", "الألوان")} value={look} onChange={(v) => setColors([...looks[v as keyof typeof looks]])} segments={(Object.keys(looks) as (keyof typeof looks)[]).map((k) => ({ value: k, label: say(t, lookNames[k]) }))} />
          </div>
          <div className="flex gap-2">
            {colors.map((c, i) => (
              <input
                key={i}
                type="color"
                value={c}
                aria-label={`${t("Colour", "لون")} ${i + 1}`}
                onChange={(e) => setColors((all) => all.map((x, k) => (k === i ? e.target.value : x)))}
                className="size-9 cursor-pointer appearance-none overflow-hidden rounded-full border-0 bg-transparent p-0 shadow-[inset_0_0_0_1px_var(--op-line-2)] [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-0"
              />
            ))}
          </div>
        </div>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {sliders.map((s) => (
            <label key={s.key} htmlFor={`${uid}-${s.key}`} className="grid gap-1 text-sm font-medium">
              <span className="flex justify-between gap-3">
                {say(t, s.label)}
                <span dir="ltr" className="tabular-nums text-muted-foreground">{values[s.key]}{s.unit && ` ${s.unit}`}</span>
              </span>
              <input
                id={`${uid}-${s.key}`}
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={values[s.key]}
                onChange={(e) => setValues((v) => ({ ...v, [s.key]: Number(e.target.value) }))}
                className="h-6 w-full cursor-pointer accent-[var(--op-primary)]"
              />
            </label>
          ))}
        </div>
        <div className="grid min-w-0 gap-1.5">
          <span className="text-xs font-semibold text-muted-foreground">{t("Starts from", "تبدأ من")}</span>
          <SegmentedControl size="sm" label={t("Starts from", "تبدأ من")} value={origin} onChange={setOrigin} segments={[{ value: "pointer", label: t("Press", "الضغطة") }, { value: "center", label: t("Centre", "المنتصف") }, { value: "top", label: t("Top", "أعلى") }, { value: "bottom", label: t("Bottom", "أسفل") }, { value: "start", label: t("Start", "البداية") }, { value: "end", label: t("End", "النهاية") }]} />
        </div>
      </div>
      <CodeBlock title={t("your sweep", "الموجة الخاصة بك")} code={code} />
    </div>
  );
}
