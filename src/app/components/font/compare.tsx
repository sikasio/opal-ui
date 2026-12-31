"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DataTable } from "@/registry/opal/data-table";
import { KpiTile } from "@/registry/opal/kpi-tile";
import { SegmentedControl } from "@/registry/opal/segmented-control";

type Face = "originals" | "opal";
type Lang = "en" | "ar";

const NAME: Record<Face, string> = { originals: "Urbanist + Tajawal", opal: "Opal UI Sans" };
const FACES: Face[] = ["originals", "opal"];
const face = (f: Face): CSSProperties | undefined => (f === "originals" ? { fontFamily: "var(--font-original-latin), var(--font-original-arabic), sans-serif" } : undefined);

function Tag({ f }: { f: Face }) {
  return <p className={cn("text-sm font-semibold", f === "opal" ? "text-primary" : "text-muted-foreground")}>{NAME[f]}</p>;
}

function Part({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid min-w-0 gap-4">
      <div className="grid gap-1">
        <h2 className="text-2xl font-semibold tracking-[-0.005em]">{title}</h2>
        <p className="max-w-[680px] text-muted-foreground text-pretty">{text}</p>
      </div>
      {children}
    </section>
  );
}

const words = {
  en: {
    tiles: ["Revenue", "New deals", "Customers"],
    cols: ["Customer", "Month", "Value"],
    rows: ["Northwind Clinics", "Nile Trading النيل", "Pro renewal"],
    months: ["December", "November", "January"],
  },
  ar: {
    tiles: ["الإيرادات", "صفقات جديدة", "العملاء"],
    cols: ["العميل", "الشهر", "القيمة"],
    rows: ["عيادات Northwind", "مؤسسة النيل للتجارة", "تجديد اشتراك Pro"],
    months: ["ديسمبر", "نوفمبر", "يناير"],
  },
};
const totals = [41210, 117, 1931];
const values = [11400.5, 9118.25, 1171.1];
const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2 });

function Dashboard() {
  const [f, setF] = useState<Face>("opal");
  const [lang, setLang] = useState<Lang>("ar");
  const w = words[lang];
  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl label="Font of the example" value={f} onChange={setF} segments={FACES.map((value) => ({ value, label: NAME[value] }))} />
        <SegmentedControl label="Language of the example" value={lang} onChange={setLang} dir="ltr" segments={[{ value: "en", label: "English" }, { value: "ar", label: "العربية" }]} />
      </div>
      <div key={lang} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} style={face(f)} className="grid min-w-0 gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {w.tiles.map((label, i) => (
            <KpiTile key={label} index={i} tone={(["sky", "mint", "lemon"] as const)[i]} label={label} value={totals[i]} format={(n) => Math.round(n).toLocaleString("en-US")} />
          ))}
        </div>
        <div className="pane min-w-0 overflow-x-auto p-4 [&_table]:min-w-0">
          <DataTable
            rows={w.rows.map((name, i) => ({ id: String(i), name, month: w.months[i], value: values[i] }))}
            columns={[
              { key: "name", header: w.cols[0] },
              { key: "month", header: w.cols[1], className: "max-sm:hidden" },
              { key: "value", header: w.cols[2], align: "end", cell: (r) => money(r.value) },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/** Your own words in both. */
function TryIt() {
  const id = useId();
  const [text, setText] = useState("Good morning صباح الخير");
  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <label htmlFor={id} className="text-sm font-semibold">Your text</label>
        <input
          id={id}
          dir="auto"
          value={text}
          maxLength={80}
          onChange={(e) => setText(e.target.value)}
          className="well h-12 w-full rounded-[14px] px-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-[var(--op-primary)]"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {FACES.map((f) => (
          <div key={f} className="pane grid min-w-0 content-start gap-3 p-5">
            <Tag f={f} />
            <p dir="auto" style={face(f)} className="min-h-[1.4em] text-3xl font-semibold leading-snug [overflow-wrap:anywhere]">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Opal UI Sans next to the two fonts it is based on. */
export function FontCompare() {
  return (
    <>
      <Part title="The same height" text="The dashed lines mark the height of English capitals. Arabic now reaches the top one.">
        <div className="grid gap-4">
          {FACES.map((f) => (
            <div key={f} className="pane grid min-w-0 gap-3 p-5">
              <Tag f={f} />
              <p style={face(f)} className="relative overflow-hidden whitespace-nowrap text-[clamp(2.1rem,9vw,5.25rem)] font-semibold leading-[1.2]">
                <span aria-hidden className="absolute inset-x-0 top-[.25em] border-t border-dashed border-[var(--op-down)] opacity-60" />
                <span aria-hidden className="absolute inset-x-0 top-[.95em] border-t border-dashed border-[var(--op-down)] opacity-60" />
                Hello <bdi lang="ar">الإدارة</bdi> 2026
              </p>
            </div>
          ))}
        </div>
      </Part>

      <Part title="The same thickness" text="Look at 600, the usual weight for titles. Tajawal has no 600, so browsers show its bold and Arabic titles look heavier.">
        <div className="grid gap-4 md:grid-cols-2">
          {FACES.map((f) => (
            <div key={f} className="pane grid gap-3 p-5">
              <Tag f={f} />
              <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-1">
                {[400, 500, 600, 700].map((weight) => (
                  <div key={weight} className="contents">
                    <dt className="text-sm text-muted-foreground">{weight}</dt>
                    <dd style={{ ...face(f), fontWeight: weight }} className="text-2xl leading-relaxed">Orders <bdi lang="ar">الطلبات</bdi></dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Part>

      <Part title="Numbers that line up" text="Every digit takes the same space in a column, and the 1 gets a small foot to fill it.">
        <div className="grid gap-4 md:grid-cols-2">
          {FACES.map((f) => (
            <div key={f} className="pane grid gap-3 p-5">
              <Tag f={f} />
              <ul style={face(f)} className="grid text-end text-3xl font-semibold leading-snug tabular-nums" dir="ltr">
                {["11,711.10", "48,290.55", "1,114.01", "90,881.71"].map((n) => <li key={n}>{n}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Part>

      <Part title="On a dashboard" text="Switch the font and watch the same cards. Big numbers stay tight, and the table lines up.">
        <Dashboard />
      </Part>

      <Part title="Try your own words" text="Type in English, Arabic or both.">
        <TryIt />
      </Part>
    </>
  );
}
