"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChartBar, Gear, Handshake, House, Moon, Sparkle, Sun, Users } from "@phosphor-icons/react";
import { CopyButton } from "@/app/components/copy-button";
import { useAppearance } from "@/lib/appearance-client";
import { docs } from "@/lib/docs/components";
import { releases } from "@/lib/docs/whats-new";
import { palettes, paletteSwatches, type Theme } from "@/lib/prefs";
import { Avatar } from "@/registry/opal/avatar";
import { BarChart } from "@/registry/opal/bar-chart";
import { DataTable } from "@/registry/opal/data-table";
import { Gauge } from "@/registry/opal/gauge";
import { KpiTile, MiniBars, MiniRing, Sparkline } from "@/registry/opal/kpi-tile";
import { LivePill } from "@/registry/opal/live-pill";
import { RiseText } from "@/registry/opal/rise-text";
import { SegmentedControl } from "@/registry/opal/segmented-control";
import { SideDock } from "@/registry/opal/side-dock";
import { StatusPill } from "@/registry/opal/status-pill";

const CALM = [0.22, 1, 0.36, 1] as const;
const INSTALL = "claude mcp add --transport http opal-ui https://opalui.sikasio.com/mcp";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-6";

const Up = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: CALM, delay }}>
    {children}
  </motion.div>
);

function Actions() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/components" className="inline-flex h-12 items-center gap-2 rounded-full bg-pill px-6 text-base font-semibold text-on-pill transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] active:scale-[0.98]">
        Browse components <ArrowRight className="size-4" />
      </Link>
      <Link href="/components/mcp" className="inline-flex h-12 items-center gap-2 rounded-full bg-glass-2 px-6 text-base font-semibold shadow-[inset_0_0_0_1px_var(--op-line-2)] transition-colors duration-300 hover:bg-glass-3">
        <Sparkle className="size-4" weight="duotone" /> Use with your AI
      </Link>
    </div>
  );
}

/* ------------------------------------------------------------ one dashboard */
type Row = { id: string; name: string; owner: string; stage: string; tone: "success" | "info" | "warning"; value: number };
const vals = [12, 9, 14, 7, 11, 16, 13, 18, 15, 17, 10, 21, 19, 24];

function Dash({ ar, only }: { ar?: boolean; only?: number }) {
  const t = (en: string, a: string) => (ar ? a : en);
  const show = (n: number) => only === undefined || only >= n;
  const slot = (n: number, node: ReactNode, className = "") => (
    <div className={className}>
      <AnimatePresence>
        {show(n) && (
          <motion.div className="h-full" initial={only === undefined ? false : { opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: CALM }}>
            {node}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
  const rows: Row[] = [
    { id: "1", name: t("Kestrel Labs", "مختبرات كيستريل"), owner: t("Shahd Ibrahim", "شهد إبراهيم"), stage: t("Won", "تم الكسب"), tone: "success", value: 27100 },
    { id: "2", name: t("Northwind Clinics", "عيادات نورث"), owner: t("Omar Nabil", "عمر نبيل"), stage: t("Proposal", "عرض سعر"), tone: "info", value: 18400 },
    { id: "3", name: t("Bloom Dental", "بلوم للأسنان"), owner: t("Lina Farouk", "لينا فاروق"), stage: t("Waiting", "في الانتظار"), tone: "warning", value: 9300 },
  ];
  return (
    <div dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"} className="flex h-full gap-5 p-5">
      <div className="flex-none">
        <SideDock
          label={t("Demo", "تجربة")}
          value="home"
          onSelect={() => {}}
          items={[
            { value: "home", label: t("Overview", "نظرة عامة"), icon: House },
            { value: "deals", label: t("Deals", "الصفقات"), icon: Handshake, badge: 4 },
            { value: "people", label: t("People", "العملاء"), icon: Users },
            { value: "reports", label: t("Reports", "التقارير"), icon: ChartBar },
            { value: "settings", label: t("Settings", "الإعدادات"), icon: Gear },
          ]}
        />
      </div>
      <div className="grid min-w-0 flex-1 content-start gap-4">
        <div className="flex items-center justify-between">
          <p className="text-3xl font-semibold tracking-[-0.015em]">{t("Overview", "نظرة عامة")}</p>
          <LivePill value={7} label={t("open deals now", "صفقات مفتوحة الآن")} />
        </div>
        <div className="grid grid-cols-4 gap-4">
          {slot(1, <KpiTile index={0} tone="sky" label={t("New leads today", "عملاء جدد اليوم")} value={48} delta={0.214} note={t("vs yesterday", "عن أمس")} chart={<MiniBars values={[31, 39, 48]} />} />)}
          {slot(1, <KpiTile index={1} tone="mint" label={t("Win rate", "نسبة الكسب")} value={0.372} format={(n) => `${(n * 100).toFixed(1)}%`} delta={0.018} deltaPoints note={t("vs last week", "عن الأسبوع")} chart={<Sparkline values={[0.31, 0.36, 0.33, 0.35, 0.34, 0.37]} />} />)}
          {slot(2, <KpiTile index={2} tone="lemon" label={t("Open deals", "صفقات مفتوحة")} value={23} note={t("6 need a reply", "6 تنتظر الرد")} chart={<MiniRing share={0.71} />} />)}
          {slot(2, <KpiTile index={3} tone="coral" label={t("Revenue", "الإيرادات")} value={42750} format={(n) => `$${Math.round(n).toLocaleString("en")}`} delta={0.083} note={t("this month", "هذا الشهر")} chart={<MiniBars values={[22, 34, 30, 41]} />} />)}
        </div>
        <div className="grid grid-cols-3 gap-4">
          {slot(3, <div className="pane grid h-full gap-3 p-5">
            <p className="font-semibold">{t("New deals by day", "الصفقات الجديدة يوميًا")}</p>
            <BarChart height={190} valueLabel={t("New deals", "صفقات جديدة")} avgLabel={(a) => t(`avg ${a.toFixed(1)}`, `المتوسط ${a.toFixed(1)}`)} points={vals.map((v, i) => { const d = 25 + i > 30 ? i - 5 : 25 + i; return { label: `${d} ${25 + i > 30 ? t("Dec", "ديسمبر") : t("Nov", "نوفمبر")}`, short: String(d), value: v }; })} />
          </div>, "col-span-2")}
          {slot(4, <div className="pane grid h-full content-between gap-3 p-5">
            <p className="font-semibold">{t("Pipeline health", "صحة المبيعات")}</p>
            <Gauge value={74} delta={5} label={t("Pipeline health", "صحة المبيعات")} caption={t("out of 100", "من 100")} />
          </div>)}
        </div>
        {slot(5, <div className="pane p-3">
          <DataTable<Row>
            rows={rows}
            columns={[
              { key: "name", header: t("Deal", "الصفقة"), cell: (r) => <b className="font-semibold">{r.name}</b> },
              { key: "owner", header: t("Owner", "المسؤول"), cell: (r) => <span className="inline-flex items-center gap-2"><Avatar name={r.owner} size="sm" />{r.owner}</span> },
              { key: "stage", header: t("Stage", "المرحلة"), cell: (r) => <StatusPill tone={r.tone}>{r.stage}</StatusPill> },
              { key: "value", header: t("Value", "القيمة"), align: "end", cell: (r) => `$${r.value.toLocaleString("en")}` },
            ]}
          />
        </div>)}
      </div>
    </div>
  );
}

/** Draws the dashboard at 1240px and scales it to fit. */
function Fit({ children, height, end }: { children: ReactNode; height: number; end?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(Math.max(0.62, e.contentRect.width / 1240)));
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative overflow-hidden" style={{ height: height * s }}>
      <div className={`absolute top-0 ${end ? "right-0 origin-top-right" : "left-0 origin-top-left"}`} style={{ width: 1240, height, transform: `scale(${s})` }}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------ say it, and it is built */
type Lang = "en" | "ar";
const say = {
  en: {
    ask: "Build a sales dashboard with Opal: number tiles, a daily chart and a deals table.",
    wait: "Waiting for your request",
    steps: ["Read Opal's rules", "Added the number tiles", "Added more tiles", "Added the daily chart", "Added the gauge", "Added the deals table", "Checked the code, 0 problems"],
  },
  ar: {
    ask: "اعمل لوحة مبيعات بمكونات Opal: بطاقات أرقام ورسم يومي وجدول للصفقات.",
    wait: "في انتظار طلبك",
    steps: ["قراءة قواعد Opal", "إضافة بطاقات الأرقام", "إضافة باقي البطاقات", "إضافة الرسم اليومي", "إضافة المؤشر", "إضافة جدول الصفقات", "تم فحص الكود، بدون أخطاء"],
  },
};
const LAST = say.en.steps.length;

/** The two languages share one edge that wipes across: Arabic comes in from the right, English from the left. */
const wipe = {
  enter: (l: Lang) => ({ clipPath: l === "ar" ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }),
  show: { clipPath: "inset(0% 0% 0% 0%)" },
  leave: (l: Lang) => ({ clipPath: l === "ar" ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" }),
};

function LanguageSwitch({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  return <SegmentedControl size="sm" dir="ltr" label="Dashboard language" value={lang} onChange={(v) => onLang(v as Lang)} segments={[{ value: "en", label: "English" }, { value: "ar", label: "عربي" }]} />;
}

function HeroStage({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let stop = false;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await wait(700);
      for (let i = 1; i <= 40 && !stop; i++) { setN(i / 40); await wait(48); }
      for (let i = 1; i <= LAST && !stop; i++) { await wait(i === 1 ? 500 : 750); setStep(i); }
    })();
    return () => { stop = true; };
  }, [reduce]);
  const typed = reduce ? 1 : n;
  const at = reduce ? LAST : step;
  const t = say[lang];
  const ar = lang === "ar";
  const done = at === LAST;
  return (
    <section className={`${wrap} grid gap-12 pb-14 pt-10 lg:grid-cols-12 lg:items-center lg:gap-10`}>
      <div className="grid gap-7 lg:col-span-4">
        <Up>
          <Link href="/components/whats-new" className="group inline-flex max-w-full items-center gap-2.5 rounded-full bg-glass-2 py-1.5 pe-4 ps-1.5 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--op-line-2)] transition-colors duration-300 hover:bg-glass-3">
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs text-primary">New</span>
            <span className="truncate">{releases[0].title}</span>
            <ArrowRight className="size-4 flex-none transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </Up>
        <h1 aria-label="Ask for it. Watch it land." className="grid text-[clamp(2.75rem,4.7vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
          <RiseText as="span" text="Ask for it." className="block" />
          <RiseText as="span" text="Watch it land." delay={0.2} letterClassName="op-iridescent" className="block" />
        </h1>
        <Up delay={0.3}><p className="max-w-[420px] text-lg text-muted-foreground text-pretty">{docs.length} free React components for CRM and admin apps, with an MCP server that teaches your AI to use them properly. In English and Arabic.</p></Up>
        <Up delay={0.4}><Actions /></Up>
        <Up delay={0.5} className="flex w-full min-w-0 max-w-[420px] items-center gap-2 rounded-full bg-[#16151f] py-1.5 pe-1.5 ps-4 text-[#e8e6f3] dark:shadow-[inset_0_0_0_1px_var(--op-line)]">
          <span className="text-white/40">$</span><code className="min-w-0 flex-1 truncate font-mono text-[13px]">{INSTALL}</code>
          <CopyButton text={INSTALL} className="text-white/60 hover:bg-white/10 hover:text-white" />
        </Up>
      </div>
      <Up delay={0.35} className="min-w-0 lg:col-span-8">
        <div className="pane overflow-hidden rounded-[32px]">
          {/* The request sits on top of the window it builds, so nothing shows through it. */}
          <div dir={ar ? "rtl" : "ltr"} lang={lang} className="flex items-center gap-4 px-5 py-4 max-sm:flex-wrap">
            <span className="grid size-10 flex-none place-items-center rounded-full bg-brand-soft text-primary">
              <motion.span animate={done || reduce ? { rotate: 0 } : { rotate: 360 }} transition={done ? { duration: 0.6, ease: CALM } : { duration: 6, repeat: Infinity, ease: "linear" }}><Sparkle className="size-5" weight="fill" /></motion.span>
            </span>
            <div className="grid min-w-0 flex-1 gap-0.5 max-sm:basis-[70%]">
              <p className="relative font-semibold leading-snug">
                <span className="invisible" aria-hidden>{t.ask}</span>
                <span className="absolute inset-0">{t.ask.slice(0, Math.round(typed * t.ask.length))}{!done && <span className="ms-0.5 inline-block h-[1em] w-0.5 translate-y-0.5 animate-pulse rounded-full bg-[var(--op-primary)]" />}</span>
              </p>
              <span className="h-5 overflow-hidden text-sm text-muted-foreground" aria-live="polite">
                <motion.span key={`${lang}-${at}`} initial={reduce ? false : { y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45, ease: CALM }} className="block truncate">{at ? t.steps[at - 1] : t.wait}</motion.span>
              </span>
            </div>
            <div className="flex-none max-sm:ms-14"><LanguageSwitch lang={lang} onLang={onLang} /></div>
          </div>
          <div dir={ar ? "rtl" : "ltr"} className="h-0.5 bg-[var(--op-line)]"><motion.div className={`h-full bg-[var(--op-primary)] ${ar ? "origin-right" : "origin-left"}`} initial={{ scaleX: 0 }} animate={{ scaleX: at / LAST }} transition={{ duration: 0.7, ease: CALM }} /></div>
          <div className="grid [&>*]:[grid-area:1/1]">
            <AnimatePresence initial={false} custom={lang}>
              <motion.div key={lang} custom={lang} variants={wipe} initial={reduce ? false : "enter"} animate="show" exit="leave" transition={{ duration: reduce ? 0 : 1, ease: CALM }} className="min-w-0">
                <Fit height={748} end={ar}><Dash ar={ar} only={at - 1} /></Fit>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Up>
    </section>
  );
}

/** The first screen: a request that builds a dashboard, and a strip to try palettes, themes and languages on it. */
export function Hero() {
  const [lang, setLang] = useState<Lang>("en");
  return (
    <>
      <HeroStage lang={lang} onLang={setLang} />
      <TryStrip lang={lang} onLang={setLang} />
    </>
  );
}

/* ------------------------------------------------------- the facts, but usable */
function TryStrip({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  const { theme, palette: pal, setTheme, setPalette } = useAppearance();
  const cell = "grid content-between gap-6 p-6";
  const head = (a: string, b: string) => <div><p className="text-lg font-semibold tracking-[-0.005em]">{a}</p><p className="text-sm text-muted-foreground">{b}</p></div>;
  return (
    <section aria-label="Try Opal" className={`${wrap} pb-14`}>
      <div className="pane grid divide-[var(--op-line)] max-sm:divide-y sm:grid-cols-2 xl:grid-cols-4 xl:divide-x">
        <div className={cell}>
          {head("Six palettes", "Pick one, this page changes")}
          <div className="flex gap-2.5">
            {palettes.map((p) => (
              <button key={p} type="button" aria-label={`${p} palette`} aria-pressed={pal === p} onClick={() => setPalette(p)}
                className="size-8 rounded-full outline-offset-3 transition-transform duration-300 hover:scale-110 aria-pressed:outline-2 aria-pressed:outline-[var(--op-text)]"
                style={{ background: `conic-gradient(${paletteSwatches[p].map((c, i) => `${c} ${i * 25}% ${(i + 1) * 25}%`).join(",")})` }} />
            ))}
          </div>
        </div>
        <div className={cell}>
          {head("Light and dark", "Every piece, both themes")}
          <div className="justify-self-start"><SegmentedControl size="sm" label="Theme" value={theme} onChange={(v) => setTheme(v as Theme)} segments={[{ value: "light", label: "Light", icon: <Sun className="size-4" /> }, { value: "dark", label: "Dark", icon: <Moon className="size-4" /> }]} /></div>
        </div>
        <div className={cell}>
          {head("English and Arabic", "Switch it, the dashboard follows")}
          <div className="justify-self-start"><LanguageSwitch lang={lang} onLang={onLang} /></div>
        </div>
        <Link href="/components" className={`${cell} group`}>
          {head(`${docs.length} components`, "Copied into your project")}
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold">See them all <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" /></span>
        </Link>
      </div>
    </section>
  );
}

