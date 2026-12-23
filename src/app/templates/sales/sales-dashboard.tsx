"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, EnvelopeSimple, NotePencil, Phone, Trophy } from "@phosphor-icons/react";
import { OpalMark } from "@/components/admin/logo";
import { DocsThemeToggle } from "@/app/components/theme";
import { ActivityFeed } from "@/registry/opal/activity-feed";
import { BarChart } from "@/registry/opal/bar-chart";
import { Avatar } from "@/registry/opal/avatar";
import { BarList } from "@/registry/opal/bar-list";
import { CountUp } from "@/registry/opal/count-up";
import { DataTable } from "@/registry/opal/data-table";
import { Gauge } from "@/registry/opal/gauge";
import { Sparkline } from "@/registry/opal/kpi-tile";
import { LivePill } from "@/registry/opal/live-pill";
import { NavPills } from "@/registry/opal/nav-pills";
import { NotificationCenter, type Notice } from "@/registry/opal/notification-center";
import { Panel } from "@/registry/opal/panel";
import { PipelineBoard } from "@/registry/opal/pipeline-board";
import { SearchInput } from "@/registry/opal/search-input";
import { SegmentedControl } from "@/registry/opal/segmented-control";
import { StatusPill } from "@/registry/opal/status-pill";
import { cn } from "@/lib/utils";
import { dailyDeals, deals, kpis, leaders, pipeline, sources, stages } from "./data";

const money = (n: number) => (n >= 100000 ? `$${(n / 1000).toFixed(0)}k` : n >= 10000 ? `$${(n / 1000).toFixed(1)}k` : `$${n.toLocaleString("en-US")}`);
const fmt = { money, pct: (n: number) => `${(n * 100).toFixed(1)}%`, days: (n: number) => `${Math.round(n)} days` } as const;
const stageTone = { Lead: "neutral", Qualified: "info", Proposal: "brand", Negotiation: "warning", Won: "success" } as const;
const shortDate = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${d}`;
};

/**
 * Sales CRM template: a top bar layout (no side dock), a KPI strip, revenue
 * against target, pipeline health, a draggable pipeline, deals, lead sources
 * and activity. Built only from Opal registry components.
 */
export function SalesDashboard() {
  const [tab, setTab] = useState("overview");
  const [range, setRange] = useState<"month" | "quarter" | "year">("month");
  const [q, setQ] = useState("");
  const [cards, setCards] = useState(pipeline);
  const [notices, setNotices] = useState<Notice[]>([
    { id: "n1", icon: <Trophy className="size-4" weight="bold" />, tone: "var(--op-mint)", title: "Kestrel Labs signed", body: "$27,100 annual plan", time: "2 min ago" },
    { id: "n2", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-sky)", title: "Merit Bank replied", body: "They want pricing for 40 seats", time: "18 min ago" },
    { id: "n3", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-coral)", title: "Missed call from Atlas Freight", time: "Yesterday", read: true },
  ]);
  const rows = deals.filter((d) => d.company.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 backdrop-blur-[14px]">
        <div className="mx-auto flex w-full max-w-[90rem] items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/templates" className="inline-flex flex-none items-center gap-2.5" aria-label="Back to templates">
            <OpalMark className="size-8" />
            <b className="text-base font-bold tracking-[-0.02em] max-sm:hidden">Northstar</b>
          </Link>
          <div className="min-w-0 flex-1 lg:flex lg:justify-center">
            <NavPills
              value={tab}
              onSelect={setTab}
              items={[
                { value: "overview", label: "Overview" },
                { value: "deals", label: "Deals", badge: 8 },
                { value: "contacts", label: "Contacts" },
                { value: "inbox", label: "Inbox", badge: 3 },
                { value: "reports", label: "Reports" },
              ]}
            />
          </div>
          <div className="flex flex-none items-center gap-1">
            <NotificationCenter
              items={notices}
              onRead={(id) => setNotices((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)))}
              onReadAll={() => setNotices((xs) => xs.map((x) => ({ ...x, read: true })))}
            />
            <DocsThemeToggle />
            <Avatar name="Shahd Ibrahim" />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto grid w-full max-w-[90rem] gap-5 px-4 pb-16 pt-6 sm:px-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1.5">
            <p className="text-sm text-muted-foreground">Tuesday, December 8</p>
            <h1 className="text-4xl font-semibold tracking-[-0.03em]">Good morning, Shahd</h1>
            <p className="text-muted-foreground">7 deals need you today, and Merit Bank is waiting on pricing.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LivePill value={5} label="reps online" />
            <SegmentedControl
              size="sm"
              label="Range"
              value={range}
              onChange={setRange}
              segments={[
                { value: "month", label: "Month" },
                { value: "quarter", label: "Quarter" },
                { value: "year", label: "Year" },
              ]}
            />
          </div>
        </section>

        <section aria-label="Key numbers" className="pane grid grid-cols-2 lg:grid-cols-4">
          {kpis.map((k, i) => {
            const good = k.format === "days" ? k.delta < 0 : k.delta > 0;
            return (
              <div key={k.label} className={cn("grid gap-3 p-5", i > 0 && "lg:border-s lg:border-line", i % 2 === 1 && "max-lg:border-s max-lg:border-line", i > 1 && "max-lg:border-t max-lg:border-line")}>
                <p className="text-[13px] text-muted-foreground">{k.label}</p>
                <div className="flex items-end justify-between gap-3">
                  <div className="grid gap-1.5">
                    <b className="text-3xl font-semibold tracking-[-0.03em] tabular-nums">
                      <CountUp value={k.value} format={fmt[k.format]} />
                    </b>
                    <span className={cn("inline-flex w-fit items-center gap-0.5 rounded-full px-1.5 text-[11px] font-bold", good ? "bg-success-soft text-success" : "bg-danger-soft text-danger")}>
                      {k.delta > 0 ? <ArrowUp weight="bold" className="size-3" /> : <ArrowDown weight="bold" className="size-3" />}
                      {Math.abs(k.delta * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-10 w-24 max-sm:hidden">
                    <Sparkline values={[...k.spark]} />
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        <div className="grid gap-5 xl:grid-cols-12">
          <Panel className="xl:col-span-8" title="New deals" description={`${dailyDeals.reduce((a, d) => a + d.value, 0)} deals created in the last 14 days`}>
            <BarChart points={dailyDeals} valueLabel="New deals" height={250} />
          </Panel>
          <Panel className="xl:col-span-4" title="Pipeline health" description="Coverage, velocity and stalled deals">
            <Gauge value={74} delta={5} label="Pipeline health" caption="out of 100" />
            <ul className="mt-6 grid gap-3">
              {leaders.map((l) => (
                <li key={l.name} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <Avatar name={l.name} size="sm" />
                  <div className="grid gap-1">
                    <span className="truncate text-sm font-medium">{l.name}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-well">
                      <span className="block h-full rounded-full bg-[var(--op-c1)]" style={{ width: `${l.quota * 100}%` }} />
                    </span>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">{money(l.won)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <Panel title="Pipeline" description="Drag a deal to move it to another stage">
          <PipelineBoard
            columns={stages}
            cards={cards.map((c) => ({ ...c, footer: <Avatar name={c.owner} size="sm" /> }))}
            onMove={(id, column) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, column } : c)))}
            format={money}
          />
        </Panel>

        <div className="grid gap-5 xl:grid-cols-12">
          <Panel className="xl:col-span-8" title="Deals closing soon" action={<SearchInput value={q} onChange={setQ} placeholder="Search deals" className="sm:w-56" />}>
            <DataTable
              rows={rows}
              empty="No deals match that search."
              columns={[
                { key: "company", header: "Company", sort: (r) => r.company, cell: (r) => <span className="font-semibold">{r.company}</span> },
                { key: "owner", header: "Owner", sort: (r) => r.owner, cell: (r) => <span className="inline-flex items-center gap-2"><Avatar name={r.owner} size="sm" />{r.owner}</span> },
                { key: "stage", header: "Stage", cell: (r) => <StatusPill tone={stageTone[r.stage as keyof typeof stageTone]}>{r.stage}</StatusPill> },
                { key: "close", header: "Close", sort: (r) => r.close, cell: (r) => shortDate(r.close) },
                { key: "score", header: "Score", sort: (r) => r.score, align: "end" },
                { key: "value", header: "Value", sort: (r) => r.value, align: "end", cell: (r) => money(r.value) },
              ]}
            />
          </Panel>
          <div className="grid content-start gap-5 xl:col-span-4">
            <Panel title="Lead sources" description="New leads this month">
              <BarList items={sources} />
            </Panel>
            <Panel title="Activity">
              <ActivityFeed
                items={[
                  { id: "a1", icon: <Trophy className="size-4" weight="bold" />, tone: "var(--op-mint)", title: <><b>Kestrel Labs</b> moved to Won</>, meta: "$27,100, annual plan", time: "9:42" },
                  { id: "a2", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-sky)", title: <>Call with <b>Atlas Freight</b></>, meta: "34 min, follow up Friday", time: "8:15" },
                  { id: "a3", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-lemon)", title: <>Proposal sent to <b>Northwind</b></>, time: "Mon" },
                  { id: "a4", icon: <NotePencil className="size-4" weight="bold" />, tone: "var(--op-coral)", title: <>Note on <b>Merit Bank</b></>, meta: "Security review starts Dec 14", time: "Dec 4" },
                ]}
              />
            </Panel>
          </div>
        </div>
      </main>
    </div>
  );
}
