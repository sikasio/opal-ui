"use client";

import { useState } from "react";
import { CheckCircle, EnvelopeSimple, HourglassMedium, MagnifyingGlass, NotePencil, PaperPlaneTilt, Phone, Trophy, XCircle } from "@phosphor-icons/react";
import { ChartPieSlice, ClipboardText, Gear, SquaresFour, UsersThree, Wrench } from "@phosphor-icons/react";
import { ActivityFeed } from "@/registry/opal/activity-feed";
import { DetailDrawer, type DrawerSide } from "@/registry/opal/detail-drawer";
import { NotificationCenter, type Notice } from "@/registry/opal/notification-center";
import { PageHeader } from "@/registry/opal/page-header";
import { RiseText } from "@/registry/opal/rise-text";
import { PalettePicker } from "@/registry/opal/palette-picker";
import { SideDock } from "@/registry/opal/side-dock";
import { PALETTE_COOKIE, paletteSwatches, palettes, savePref, type Palette } from "@/lib/prefs";
import { useInitialAppearance } from "@/lib/appearance-client";
import { AreaChart } from "@/registry/opal/area-chart";
import { Avatar, AvatarStack } from "@/registry/opal/avatar";
import { BarChart } from "@/registry/opal/bar-chart";
import { BarList } from "@/registry/opal/bar-list";
import { DataTable } from "@/registry/opal/data-table";
import { Gauge } from "@/registry/opal/gauge";
import { LivePill } from "@/registry/opal/live-pill";
import { Panel } from "@/registry/opal/panel";
import { PipelineBoard, type PipelineCard } from "@/registry/opal/pipeline-board";
import { Rating } from "@/registry/opal/rating";
import { SearchInput } from "@/registry/opal/search-input";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, type ConfirmOptions } from "@/registry/opal/confirm-dialog";
import { CountUp } from "@/registry/opal/count-up";
import { EmptyState } from "@/registry/opal/empty-state";
import { Equaliser, KpiTile, MiniBars, MiniRing, Sparkline } from "@/registry/opal/kpi-tile";
import { NavPills } from "@/registry/opal/nav-pills";
import { SegmentedControl } from "@/registry/opal/segmented-control";
import { StatusDot, StatusPill } from "@/registry/opal/status-pill";
import { DocsThemeToggle } from "./theme";
import { OpalToaster, toast, type ToastPosition } from "@/registry/opal/toast";
import { FlowDiagram, type HubStyle } from "@/registry/opal/flow-diagram";
import { ChatCircle, CheckSquareOffset, Database, EnvelopeSimpleOpen, FilePdf, Handshake, HardDrives, Lightning, Receipt, Star as StarIcon, Archive, WhatsappLogo, CloudArrowUp, ClockCounterClockwise } from "@phosphor-icons/react";

function KpiPreview() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-4">
      <KpiTile index={0} tone="sky" label="New leads today" value={48} delta={0.214} note="vs yesterday" chart={<MiniBars values={[31, 39, 48]} />} footer="See leads" />
      <KpiTile index={1} tone="mint" label="Win rate" value={0.372} format={(n) => `${(n * 100).toFixed(1)}%`} delta={-0.018} deltaPoints note="vs last week" chart={<Sparkline values={[0.41, 0.36, 0.39, 0.35, 0.38, 0.37]} />} footer="See deals" />
      <KpiTile index={2} tone="lemon" label="Open tickets" value={17} note="5 waiting on you" chart={<MiniRing share={0.71} />} footer="Open inbox" />
      <KpiTile index={3} tone="coral" label="First reply" value={23} format={(n) => `${Math.round(n)} min`} note="median this week" chart={<Equaliser values={[0.4, 0.55, 0.35, 0.7, 0.5, 0.62, 0.45, 0.8, 0.58, 0.66, 0.5, 0.9]} />} footer="See team" />
    </div>
  );
}

function StatusPreview() {
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2">
        <StatusPill tone="success" icon={CheckCircle}>Won</StatusPill>
        <StatusPill tone="warning" icon={HourglassMedium}>Negotiation</StatusPill>
        <StatusPill tone="info" icon={PaperPlaneTilt}>Proposal sent</StatusPill>
        <StatusPill tone="danger" icon={XCircle}>Lost</StatusPill>
        <StatusPill tone="brand">New</StatusPill>
        <StatusPill tone="neutral">Archived</StatusPill>
      </div>
      <div className="flex flex-wrap gap-5">
        <StatusDot tone="success" icon={CheckCircle}>Paid</StatusDot>
        <StatusDot tone="warning" icon={HourglassMedium}>Due in 3 days</StatusDot>
        <StatusDot tone="danger">Overdue</StatusDot>
      </div>
    </div>
  );
}

function NavPreview() {
  const [v, setV] = useState("deals");
  return (
    <NavPills
      value={v}
      onSelect={setV}
      items={[
        { value: "overview", label: "Overview" },
        { value: "deals", label: "Deals", badge: 12 },
        { value: "contacts", label: "Contacts" },
        { value: "inbox", label: "Inbox", badge: 3 },
        { value: "reports", label: "Reports" },
      ]}
    />
  );
}

function SegmentedPreview() {
  const [v, setV] = useState<"all" | "open" | "won" | "lost">("open");
  return (
    <SegmentedControl
      value={v}
      onChange={setV}
      label="Deal stage"
      segments={[
        { value: "all", label: "All", count: 86 },
        { value: "open", label: "Open", count: 41 },
        { value: "won", label: "Won", count: 32 },
        { value: "lost", label: "Lost", count: 13 },
      ]}
    />
  );
}

function ConfirmPreview() {
  const [o, setO] = useState<ConfirmOptions | null>(null);
  return (
    <>
      <Button
        variant="destructive"
        onClick={() =>
          setO({
            title: "Close this deal as lost?",
            description: "The deal leaves the pipeline. You can reopen it from the archive.",
            confirmLabel: "Close as lost",
            tone: "danger",
            reasonLabel: "Reason",
            reasonPlaceholder: "For example: went with a competitor",
            onConfirm: () => {},
          })
        }
      >
        Close deal
      </Button>
      <ConfirmDialog options={o} onClose={() => setO(null)} />
    </>
  );
}

const deals = [
  { id: "d1", company: "Northwind Clinics", owner: "Salma Ibrahim", stage: "Proposal", value: 18400, close: "Dec 19" },
  { id: "d2", company: "Atlas Freight", owner: "Omar Haddad", stage: "Negotiation", value: 42750, close: "Dec 23" },
  { id: "d3", company: "Bloom Dental", owner: "Lina Farouk", stage: "Qualified", value: 9300, close: "Jan 08" },
  { id: "d4", company: "Kestrel Labs", owner: "Youssef Nabil", stage: "Won", value: 27100, close: "Dec 02" },
];

function TablePreview() {
  return (
    <div className="pane w-full max-w-3xl p-4">
      <DataTable
        rows={deals}
        columns={[
          { key: "company", header: "Company", sort: (r) => r.company, cell: (r) => <span className="font-semibold">{r.company}</span> },
          { key: "owner", header: "Owner", sort: (r) => r.owner, cell: (r) => <span className="inline-flex items-center gap-2"><Avatar name={r.owner} size="sm" />{r.owner}</span> },
          { key: "stage", header: "Stage", cell: (r) => <StatusPill tone={r.stage === "Won" ? "success" : r.stage === "Negotiation" ? "warning" : "info"}>{r.stage}</StatusPill> },
          { key: "close", header: "Close", sort: (r) => r.close },
          { key: "value", header: "Value", align: "end", sort: (r) => r.value, cell: (r) => `$${r.value.toLocaleString()}` },
        ]}
      />
    </div>
  );
}

function SearchPreview() {
  const [q, setQ] = useState("Atlas");
  return <SearchInput value={q} onChange={setQ} placeholder="Search contacts" />;
}

function PipelinePreview() {
  const [cards, setCards] = useState<PipelineCard[]>([
    { id: "p1", column: "qualified", title: "Bloom Dental", subtitle: "3 locations, wants a demo", value: 9300 },
    { id: "p2", column: "qualified", title: "Harbor Coffee", subtitle: "Inbound from webinar", value: 4800 },
    { id: "p3", column: "proposal", title: "Northwind Clinics", subtitle: "Sent Monday", value: 18400 },
    { id: "p4", column: "negotiation", title: "Atlas Freight", subtitle: "Asking for annual terms", value: 42750 },
    { id: "p5", column: "won", title: "Kestrel Labs", subtitle: "Signed Dec 2", value: 27100 },
  ]);
  return (
    <div className="w-full">
      <PipelineBoard
        columns={[
          { id: "qualified", title: "Qualified", tone: "var(--op-sky)" },
          { id: "proposal", title: "Proposal", tone: "var(--op-lemon)" },
          { id: "negotiation", title: "Negotiation", tone: "var(--op-coral)" },
          { id: "won", title: "Won", tone: "var(--op-mint)" },
        ]}
        cards={cards}
        onMove={(id, column) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, column } : c)))}
      />
    </div>
  );
}

function NotifyPreview() {
  const [items, setItems] = useState<Notice[]>([
    { id: "n1", icon: <Trophy className="size-4" weight="bold" />, tone: "var(--op-mint)", title: "Kestrel Labs signed", body: "$27,100 annual plan, closed by Youssef", time: "2 min ago" },
    { id: "n2", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-sky)", title: "Merit Bank replied", body: "They want pricing for 40 seats", time: "18 min ago" },
    { id: "n3", icon: <NotePencil className="size-4" weight="bold" />, tone: "var(--op-lemon)", title: "Lina mentioned you", body: "On Bloom Dental: can you join Thursday's demo?", time: "1 h ago" },
    { id: "n4", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-coral)", title: "Missed call from Atlas Freight", time: "Yesterday", read: true },
  ]);
  return (
    <div className="flex h-[440px] w-full items-start justify-center pt-4">
      <div className="pane inline-flex items-center gap-2 p-1.5">
        <span className="px-3 text-sm font-semibold">Northstar</span>
        <NotificationCenter
          items={items}
          onRead={(id) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)))}
          onReadAll={() => setItems((xs) => xs.map((x) => ({ ...x, read: true })))}
        />
      </div>
    </div>
  );
}

function DockPreview() {
  const [v, setV] = useState("overview");
  const items = [
    { value: "overview", label: "Overview", icon: SquaresFour },
    { value: "orders", label: "Orders", icon: ClipboardText, badge: 4 },
    { value: "team", label: "Team", icon: UsersThree },
    { value: "reports", label: "Reports", icon: ChartPieSlice },
    { value: "tools", label: "Tools", icon: Wrench },
    { value: "settings", label: "Settings", icon: Gear },
  ];
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <SideDock items={items} value={v} onSelect={setV} />
      <SideDock items={items} value={v} onSelect={setV} orientation="horizontal" />
    </div>
  );
}

function DrawerPreview() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<DrawerSide>("end");
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap justify-center gap-3">
        <Option<DrawerSide>
          label="Side"
          value={side}
          onChange={setSide}
          options={[
            { value: "start", label: "Start" },
            { value: "end", label: "End" },
            { value: "top", label: "Top" },
            { value: "bottom", label: "Bottom" },
          ]}
        />
        <Option<"ltr" | "rtl">
          label="Direction"
          value={dir}
          onChange={setDir}
          options={[
            { value: "ltr", label: "LTR" },
            { value: "rtl", label: "RTL" },
          ]}
        />
      </div>
      <Button onClick={() => setOpen(true)}>Open Atlas Freight</Button>
      <DetailDrawer
        open={open}
        side={side}
        dir={dir}
        onClose={() => setOpen(false)}
        title="Atlas Freight"
        description="Negotiation, owned by Omar Haddad"
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>Close</Button><Button onClick={() => setOpen(false)}>Mark as won</Button></>}
      >
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div className="grid gap-1"><dt className="text-muted-foreground">Value</dt><dd className="text-2xl font-semibold">$42,750</dd></div>
          <div className="grid gap-1"><dt className="text-muted-foreground">Close date</dt><dd className="text-2xl font-semibold">Dec 23</dd></div>
        </dl>
        <div className="mt-6">
          <ActivityFeed
            items={[
              { id: "x1", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-sky)", title: "Call with Hana from Atlas", meta: "Asked for annual terms", time: "8:15" },
              { id: "x2", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-lemon)", title: "Proposal v2 sent", time: "Mon" },
            ]}
          />
        </div>
      </DetailDrawer>
    </div>
  );
}

const paletteNames: Record<Palette, string> = { opal: "Opal", mono: "Mono", pastel: "Pastel", ocean: "Ocean", sage: "Sage", teal: "Teal" };
function PalettePreview() {
  const [v, setV] = useState<string>(useInitialAppearance().palette);
  return (
    <div className="w-full max-w-lg">
      <PalettePicker
        value={v}
        onChange={(id) => {
          document.documentElement.dataset.palette = id;
          savePref(PALETTE_COOKIE, id);
          setV(id);
        }}
        options={palettes.map((p) => ({ id: p, label: paletteNames[p], colors: paletteSwatches[p] }))}
      />
    </div>
  );
}

export const previews: Record<string, () => React.ReactNode> = {
  "notification-center": NotifyPreview,
  "side-dock": DockPreview,
  "detail-drawer": DrawerPreview,
  "palette-picker": PalettePreview,
  "rise-text": () => (
    <div className="grid justify-items-center gap-4 text-center">
      <RiseText text="Good morning, Salma" className="text-5xl font-semibold tracking-[-0.03em]" />
      <RiseText as="p" by="word" delay={0.4} text="Seven deals need you today." className="text-lg text-muted-foreground" />
    </div>
  ),
  "page-header": () => (
    <div className="w-full max-w-3xl">
      <PageHeader
        eyebrow="Tuesday, December 8"
        title="Good morning, Salma"
        description="7 deals need you today, and Merit Bank is waiting on pricing."
        actions={<><Button variant="outline">Export</Button><Button>New deal</Button></>}
      />
    </div>
  ),
  panel: () => (
    <Panel className="w-full max-w-md" title="Team quota" description="December, 18 working days left" action={<Button variant="outline" size="sm">Details</Button>}>
      <p className="text-3xl font-semibold tracking-tight">$184,250 <span className="text-base font-medium text-muted-foreground">of $240k</span></p>
    </Panel>
  ),
  avatar: () => (
    <div className="grid justify-items-center gap-6">
      <div className="flex items-center gap-3">
        <Avatar name="Salma Ibrahim" size="lg" />
        <Avatar name="Omar Haddad" />
        <Avatar name="Lina Farouk" size="sm" />
      </div>
      <AvatarStack names={["Salma Ibrahim", "Omar Haddad", "Lina Farouk", "Youssef Nabil", "Dina Samir", "Karim Adel"]} size="md" />
    </div>
  ),
  rating: () => (
    <div className="grid gap-3">
      <Rating value={4.7} count={312} />
      <Rating value={3.5} count={48} />
      <Rating value={5} />
    </div>
  ),
  "live-pill": () => <LivePill value={12} label="reps online" />,
  "data-table": TablePreview,
  "activity-feed": () => (
    <div className="pane w-full max-w-lg p-5">
      <ActivityFeed
        items={[
          { id: "a1", icon: <Trophy className="size-4" weight="bold" />, tone: "var(--op-mint)", title: <><b>Kestrel Labs</b> moved to Won</>, meta: "$27,100, annual plan", time: "9:42" },
          { id: "a2", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-sky)", title: <>Call with <b>Atlas Freight</b></>, meta: "34 min, follow up on Friday", time: "Yesterday" },
          { id: "a3", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-lemon)", title: <>Proposal sent to <b>Northwind Clinics</b></>, time: "Mon" },
          { id: "a4", icon: <NotePencil className="size-4" weight="bold" />, tone: "var(--op-coral)", title: <>Note on <b>Bloom Dental</b></>, meta: "Wants pricing for 3 locations", time: "Dec 4" },
        ]}
      />
    </div>
  ),
  "bar-chart": () => (
    <div className="pane w-full max-w-3xl p-5">
      <BarChart
        valueLabel="Requests"
        points={[41, 41, 43, 24, 38, 47, 44, 52, 45, 50, 39, 56, 50, 63].map((v, i) => {
          const day = ((23 + i) % 30) + 1;
          const month = 23 + i >= 30 ? "Dec" : "Nov";
          return { label: `${day} ${month}`, short: String(day), value: v, details: [{ label: "Offer accepted", value: Math.round(v * 0.66) }, { label: "Completed", value: Math.round(v * 0.52) }] };
        })}
      />
    </div>
  ),
  "area-chart": () => (
    <div className="pane w-full max-w-3xl p-5">
      <AreaChart
        labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].flatMap((m) => [`${m} 1`, `${m} 15`])}
        series={[
          { name: "Revenue", values: [31, 34, 33, 38, 41, 39, 44, 47, 46, 52, 55, 61].map((v) => v * 1000) },
          { name: "Target", values: [35, 35, 37, 37, 40, 40, 43, 43, 47, 47, 52, 52].map((v) => v * 1000) },
        ]}
        format={(n) => `$${(n / 1000).toFixed(1)}k`}
      />
    </div>
  ),
  "bar-list": () => (
    <div className="pane w-full max-w-md p-5">
      <BarList
        items={[
          { label: "Referrals", value: 142 },
          { label: "Website", value: 118 },
          { label: "LinkedIn", value: 87 },
          { label: "Events", value: 41 },
          { label: "Cold email", value: 23 },
        ]}
      />
    </div>
  ),
  gauge: () => (
    <div className="w-[300px]">
      <Gauge value={78} delta={6} label="Pipeline health" caption="out of 100" />
    </div>
  ),
  "search-input": SearchPreview,
  "pipeline-board": PipelinePreview,
  "kpi-tile": KpiPreview,
  "status-pill": StatusPreview,
  "empty-state": () => (
    <EmptyState
      className="pane w-full max-w-md"
      icon={<MagnifyingGlass className="size-6" />}
      title="No contacts match"
      description="Try another name or clear the filters."
      action={<Button variant="outline" size="sm">Clear filters</Button>}
    />
  ),
  "count-up": () => (
    <p className="text-5xl font-semibold tracking-tight">
      <CountUp value={128430} format={(n) => `$${Math.round(n).toLocaleString("en-US")}`} duration={1.6} />
    </p>
  ),
  "nav-pills": NavPreview,
  "segmented-control": SegmentedPreview,
  "theme-toggle": () => (
    <div className="flex items-center gap-3 rounded-full bg-[var(--op-dock)] p-1.5 text-[var(--op-on-dock)]">
      <DocsThemeToggle />
    </div>
  ),
  "confirm-dialog": ConfirmPreview,
  toast: ToastPreview,
  "flow-diagram": FlowPreview,
};

function Option<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="grid max-w-full flex-none justify-items-center gap-1.5">
      <span className="text-[11.5px] font-semibold text-faint">{label}</span>
      <SegmentedControl size="sm" label={label} value={value} onChange={onChange} segments={options} />
    </div>
  );
}

function ToastPreview() {
  const [position, setPosition] = useState<ToastPosition>("bottom-center");
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  const id = "opal-preview";
  const opts = { toasterId: id };
  const save = () =>
    toast.promise(new Promise((r) => setTimeout(r, 1600)), {
      loading: "Saving changes",
      success: "All changes saved",
      error: "Could not save. Try again.",
      ...opts,
    });
  return (
    <div className="grid justify-items-center gap-6">
      <div className="flex flex-wrap justify-center gap-4">
        <Option
          label="Position"
          value={position}
          onChange={setPosition}
          options={[
            { value: "top-left", label: "Top left" },
            { value: "top-center", label: "Top" },
            { value: "top-right", label: "Top right" },
            { value: "bottom-left", label: "Bottom left" },
            { value: "bottom-center", label: "Bottom" },
            { value: "bottom-right", label: "Bottom right" },
          ]}
        />
        <Option label="Direction" value={dir} onChange={setDir} options={[{ value: "ltr", label: "LTR" }, { value: "rtl", label: "RTL" }]} />
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button variant="outline" onClick={() => toast.success(dir === "rtl" ? "اتنقلت الصفقة لـ مكسوبة" : "Kestrel Labs moved to Won", { ...opts, action: { label: dir === "rtl" ? "تراجع" : "Undo", onClick: () => toast(dir === "rtl" ? "اتلغى النقل" : "Move undone", opts) } })}>Success with undo</Button>
        <Button variant="outline" onClick={() => toast.error("Payment failed", { ...opts, description: "The card was declined. Ask for another card." })}>Error</Button>
        <Button variant="outline" onClick={() => toast.warning("Offer expires in 10 minutes", opts)}>Warning</Button>
        <Button variant="outline" onClick={() => toast.info("3 new requests near you", opts)}>Info</Button>
        <Button onClick={save}>Save (loading)</Button>
      </div>
      <OpalToaster id={id} position={position} dir={dir} />
    </div>
  );
}

const i4 = "size-4";

function FlowPreview() {
  const [speed, setSpeed] = useState<"slow" | "normal" | "fast">("normal");
  const [hub, setHub] = useState<HubStyle>("minimal");
  const [lines, setLines] = useState<"solid" | "dashed">("solid");
  const [pulse, setPulse] = useState<"on" | "off">("on");
  const common = {
    pulse: pulse === "on",
    pulseDuration: { slow: 4.2, normal: 2.6, fast: 1.4 }[speed],
    hubStyle: hub,
    lineStyle: lines,
  };
  return (
    <div className="grid w-full max-w-3xl gap-4">
      <div className="flex flex-wrap justify-center gap-4">
        <Option label="Speed" value={speed} onChange={setSpeed} options={[{ value: "slow", label: "Slow" }, { value: "normal", label: "Normal" }, { value: "fast", label: "Fast" }]} />
        <Option label="Hub" value={hub} onChange={setHub} options={[{ value: "minimal", label: "Minimal" }, { value: "soft", label: "Soft" }, { value: "ring", label: "Ring" }, { value: "glow", label: "Glow" }]} />
        <Option label="Lines" value={lines} onChange={setLines} options={[{ value: "solid", label: "Solid" }, { value: "dashed", label: "Dashed" }]} />
        <Option label="Pulse" value={pulse} onChange={setPulse} options={[{ value: "on", label: "On" }, { value: "off", label: "Off" }]} />
      </div>
      <div className="pane grid place-items-center px-4 py-8">
        <FlowDiagram
          {...common}
          width={640}
          height={280}
          nodes={[
            { id: "paid", x: 92, y: 140, label: "Payment received", sublabel: "Order #4821", icon: <Receipt className={i4} weight="bold" />, tone: "var(--op-mint)" },
            { id: "hub", x: 300, y: 140, kind: "hub", label: "Automation", icon: <Lightning className="size-5" weight="fill" />, tone: "var(--op-primary)" },
            { id: "wa", x: 520, y: 52, label: "WhatsApp", sublabel: "Customer receipt", icon: <WhatsappLogo className={i4} weight="bold" />, tone: "var(--op-mint)" },
            { id: "mail", x: 520, y: 140, label: "Email", sublabel: "Invoice PDF", icon: <EnvelopeSimpleOpen className={i4} weight="bold" />, tone: "var(--op-sky)" },
            { id: "crm", x: 520, y: 228, label: "CRM", sublabel: "Deal marked paid", icon: <Handshake className={i4} weight="bold" />, tone: "var(--op-coral)" },
          ]}
          edges={[
            { from: "paid", to: "hub" },
            { from: "hub", to: "wa", tone: "var(--op-mint)" },
            { from: "hub", to: "mail", tone: "var(--op-sky)" },
            { from: "hub", to: "crm", tone: "var(--op-coral)" },
          ]}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="pane grid place-items-center px-4 py-8">
          <FlowDiagram
            {...common}
            width={320}
            height={300}
            nodes={[
              { id: "db", x: 160, y: 40, label: "Data source", sublabel: "PostgreSQL", icon: <Database className={i4} weight="bold" />, tone: "var(--op-sky)" },
              { id: "hub", x: 160, y: 150, kind: "hub", label: "Sync", icon: <ClockCounterClockwise className="size-5" weight="bold" />, tone: "var(--op-primary)" },
              { id: "cache", x: 52, y: 260, label: "Cache", icon: <HardDrives className={i4} weight="bold" />, tone: "var(--op-mint)" },
              { id: "cdn", x: 160, y: 260, label: "CDN", icon: <CloudArrowUp className={i4} weight="bold" />, tone: "var(--op-primary)" },
              { id: "bak", x: 268, y: 260, label: "Backup", icon: <Archive className={i4} weight="bold" />, tone: "var(--op-lemon)" },
            ]}
            edges={[
              { from: "db", to: "hub", tone: "var(--op-sky)" },
              { from: "hub", to: "cache", tone: "var(--op-mint)" },
              { from: "hub", to: "cdn" },
              { from: "hub", to: "bak", tone: "var(--op-lemon)" },
            ]}
          />
        </div>
        <div className="pane grid place-items-center px-4 py-8">
          <FlowDiagram
            {...common}
            width={320}
            height={300}
            nodes={[
              { id: "req", x: 70, y: 150, label: "Request", sublabel: "Plumbing", icon: <CheckSquareOffset className={i4} weight="bold" />, tone: "var(--op-primary)" },
              { id: "doc", x: 240, y: 70, kind: "card", label: "Quote", badge: "PDF", icon: <FilePdf className="size-3.5" weight="bold" />, tone: "var(--op-coral)" },
              { id: "chat", x: 240, y: 200, label: "Chat", icon: <ChatCircle className={i4} weight="bold" />, tone: "var(--op-sky)" },
              { id: "rev", x: 240, y: 268, label: "Review", icon: <StarIcon className={i4} weight="fill" />, tone: "var(--op-lemon)", meta: "4.9" },
            ]}
            edges={[
              { from: "req", to: "doc", tone: "var(--op-coral)" },
              { from: "req", to: "chat", tone: "var(--op-sky)", reverse: true },
              { from: "req", to: "rev", tone: "var(--op-lemon)", active: false },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

export function Preview({ slug }: { slug: string }) {
  const P = previews[slug];
  return P ? <P /> : null;
}
