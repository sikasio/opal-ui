"use client";

import { useState, type ReactNode } from "react";
import { ArrowsLeftRight, CheckCircle, HandCoins, Lock, PaperPlaneTilt } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { AreaChart } from "@/registry/opal/area-chart";
import { BarChart } from "@/registry/opal/bar-chart";
import { BarList } from "@/registry/opal/bar-list";
import { FlowDiagram } from "@/registry/opal/flow-diagram";
import { SegmentedControl } from "@/registry/opal/segmented-control";

type Lang = "en" | "ar";

const words = {
  en: {
    stays: "Stays",
    flips: "Flips",
    revenue: "Revenue",
    revenueNote: "Time runs left to right",
    months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    requests: "Requests this week",
    requestsNote: "Same days, same order",
    request: "Requests",
    average: (n: string) => `avg ${n}`,
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    services: "Top services",
    servicesNote: "Bars fill from where you start reading",
    list: ["Cleaning", "Plumbing", "Electrical", "Painting"],
    order: "Order steps",
    orderNote: "Steps follow the sentence",
    steps: ["Request", "Offer", "Done"],
  },
  ar: {
    stays: "ثابت",
    flips: "ينعكس",
    revenue: "الإيرادات",
    revenueNote: "الزمن من اليسار إلى اليمين",
    months: ["يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    requests: "طلبات الأسبوع",
    requestsNote: "نفس الأيام بنفس الترتيب",
    request: "الطلبات",
    average: (n: string) => `المتوسط ${n}`,
    days: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
    services: "أكثر الخدمات طلبًا",
    servicesNote: "الأشرطة تبدأ من حيث تبدأ القراءة",
    list: ["تنظيف", "سباكة", "كهرباء", "دهانات"],
    order: "خطوات الطلب",
    orderNote: "الخطوات تتبع اتجاه الجملة",
    steps: ["طلب", "عرض سعر", "تم"],
  },
};

function Card({ title, note, flips, tag, children }: { title: string; note: string; flips: boolean; tag: string; children: ReactNode }) {
  const Icon = flips ? ArrowsLeftRight : Lock;
  return (
    <section className="pane grid min-w-0 content-start gap-4 p-5">
      <header className="flex items-start justify-between gap-3">
        <div className="grid gap-0.5">
          <h3 className="font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground">{note}</p>
        </div>
        <span className={cn("inline-flex flex-none items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", flips ? "bg-brand-soft text-accent-foreground" : "bg-info-soft text-info")}>
          <Icon className="size-3.5" weight="bold" aria-hidden />
          {tag}
        </span>
      </header>
      {children}
    </section>
  );
}

/** The same four cards in English and Arabic, so you can watch what moves and what does not. */
export function RtlDemo() {
  const [lang, setLang] = useState<Lang>("en");
  const w = words[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  return (
    <div className="grid gap-4">
      <SegmentedControl
        label="Language of the example"
        value={lang}
        onChange={setLang}
        dir="ltr"
        segments={[
          { value: "en", label: "English" },
          { value: "ar", label: "العربية" },
        ]}
      />
      <div key={lang} lang={lang} dir={dir} className="grid gap-4 md:grid-cols-2">
        <Card title={w.revenue} note={w.revenueNote} flips={false} tag={w.stays}>
          <AreaChart labels={w.months} series={[{ name: w.revenue, values: [31, 38, 36, 44, 52, 61] }]} format={(n) => `$${n}k`} height={200} />
        </Card>
        <Card title={w.requests} note={w.requestsNote} flips={false} tag={w.stays}>
          <BarChart points={w.days.map((label, i) => ({ label, value: [18, 24, 21, 33, 29, 12, 26][i] }))} valueLabel={w.request} avgLabel={(n) => w.average(n.toFixed(0))} height={172} />
        </Card>
        <Card title={w.services} note={w.servicesNote} flips tag={w.flips}>
          <BarList items={w.list.map((label, i) => ({ label, value: [142, 96, 71, 38][i] }))} />
        </Card>
        <Card title={w.order} note={w.orderNote} flips tag={w.flips}>
          <FlowDiagram
            dir={dir}
            width={420}
            height={170}
            nodes={[
              { id: "a", x: 66, y: 85, label: w.steps[0], icon: <PaperPlaneTilt className="size-4 rtl:-scale-x-100" weight="bold" />, tone: "var(--op-sky)" },
              { id: "b", x: 212, y: 85, label: w.steps[1], icon: <HandCoins className="size-4" weight="bold" />, tone: "var(--op-lemon)" },
              { id: "c", x: 358, y: 85, label: w.steps[2], icon: <CheckCircle className="size-4" weight="bold" />, tone: "var(--op-mint)" },
            ]}
            edges={[{ from: "a", to: "b" }, { from: "b", to: "c" }]}
          />
        </Card>
      </div>
    </div>
  );
}
