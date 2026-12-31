"use client";

import { useState, type ReactNode } from "react";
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
import { ReorderList } from "@/registry/opal/reorder-list";
import { SaveBar, useLeaveGuard } from "@/registry/opal/save-bar";
import { SearchInput } from "@/registry/opal/search-input";
import { StretchSwitch } from "@/registry/opal/stretch-switch";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, type ConfirmOptions } from "@/registry/opal/confirm-dialog";
import { CountUp } from "@/registry/opal/count-up";
import { EmptyState } from "@/registry/opal/empty-state";
import { Equaliser, KpiTile, MiniBars, MiniRing, Sparkline } from "@/registry/opal/kpi-tile";
import { NavPills } from "@/registry/opal/nav-pills";
import { SegmentedControl } from "@/registry/opal/segmented-control";
import { StatusDot, StatusPill } from "@/registry/opal/status-pill";
import { StatusMark, type MarkTone } from "@/registry/opal/status-mark";
import { SweepPreview } from "./sweep-preview";
import { usePreviewLang, type PreviewProps, type Say } from "./preview-lang";
import { DocsThemeToggle } from "./theme";
import { OpalToaster, toast, type ToastPosition } from "@/registry/opal/toast";
import { FlowDiagram, type HubStyle } from "@/registry/opal/flow-diagram";
import { ChatCircle, CheckSquareOffset, Database, EnvelopeSimpleOpen, FilePdf, Handshake, HardDrives, Lightning, Receipt, Star as StarIcon, Archive, WhatsappLogo, CloudArrowUp, ClockCounterClockwise } from "@phosphor-icons/react";

function KpiPreview({ t }: PreviewProps) {
  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-4">
      <KpiTile index={0} tone="sky" label={t("New leads today", "عملاء جدد اليوم")} value={48} delta={0.214} note={t("vs yesterday", "مقارنة بأمس")} chart={<MiniBars values={[31, 39, 48]} />} footer={t("See leads", "عرض العملاء")} />
      <KpiTile index={1} tone="mint" label={t("Win rate", "نسبة الفوز")} value={0.372} format={(n) => `${(n * 100).toFixed(1)}%`} delta={-0.018} deltaPoints note={t("vs last week", "مقارنة بالأسبوع الماضي")} chart={<Sparkline values={[0.41, 0.36, 0.39, 0.35, 0.38, 0.37]} />} footer={t("See deals", "عرض الصفقات")} />
      <KpiTile index={2} tone="lemon" label={t("Open tickets", "تذاكر مفتوحة")} value={17} note={t("5 waiting on you", "5 في انتظارك")} chart={<MiniRing share={0.71} />} footer={t("Open inbox", "فتح البريد")} />
      <KpiTile index={3} tone="coral" label={t("First reply", "أول رد")} value={23} format={(n) => `${Math.round(n)} ${t("min", "دقيقة")}`} note={t("median this week", "الوسيط هذا الأسبوع")} chart={<Equaliser values={[0.4, 0.55, 0.35, 0.7, 0.5, 0.62, 0.45, 0.8, 0.58, 0.66, 0.5, 0.9]} />} footer={t("See team", "عرض الفريق")} />
    </div>
  );
}

function StatusPreview({ t }: PreviewProps) {
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2">
        <StatusPill tone="success" icon={CheckCircle}>{t("Won", "مكسوبة")}</StatusPill>
        <StatusPill tone="warning" icon={HourglassMedium}>{t("Negotiation", "تفاوض")}</StatusPill>
        <StatusPill tone="info" icon={PaperPlaneTilt}>{t("Proposal sent", "تم إرسال العرض")}</StatusPill>
        <StatusPill tone="danger" icon={XCircle}>{t("Lost", "خاسرة")}</StatusPill>
        <StatusPill tone="brand">{t("New", "جديد")}</StatusPill>
        <StatusPill tone="neutral">{t("Archived", "مؤرشفة")}</StatusPill>
      </div>
      <div className="flex flex-wrap gap-5">
        <StatusDot tone="success" icon={CheckCircle}>{t("Paid", "مدفوع")}</StatusDot>
        <StatusDot tone="warning" icon={HourglassMedium}>{t("Due in 3 days", "مستحق خلال 3 أيام")}</StatusDot>
        <StatusDot tone="danger">{t("Overdue", "متأخر")}</StatusDot>
      </div>
    </div>
  );
}

const stageNames = {
  new: ["New lead", "عميل جديد", "12 deals", "12 صفقة"],
  call: ["First call", "أول مكالمة", "8 deals", "8 صفقات"],
  proposal: ["Proposal sent", "تم إرسال العرض", "5 deals", "5 صفقات"],
  contract: ["Contract", "العقد", "3 deals", "3 صفقات"],
} as const;

function ReorderPreview({ t, dir }: PreviewProps) {
  const [stages, setStages] = useState((Object.keys(stageNames) as (keyof typeof stageNames)[]).map((id) => ({ id })));
  const name = (id: keyof typeof stageNames) => t(stageNames[id][0], stageNames[id][1]);
  return (
    <div className="pane w-full max-w-md p-4">
      <ReorderList
        dir={dir}
        items={stages}
        onReorder={setStages}
        label={(s) => name(s.id)}
        handleLabel={(n) => t(`Reorder ${n}: drag, or press the up and down arrow keys`, `رتّب ${n}: اسحب، أو استخدم سهمي أعلى وأسفل`)}
        movedLabel={(n, place, total) => t(`${n}, ${place} of ${total}`, `${n}، ${place} من ${total}`)}
      >
        {(s, { index }) => (
          <span className="flex items-center gap-3">
            <span className="grid size-7 flex-none place-items-center rounded-full bg-glass-3 text-xs font-bold tabular-nums text-muted-foreground">{index + 1}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">{name(s.id)}</span>
            <span className="text-xs text-muted-foreground">{t(stageNames[s.id][2], stageNames[s.id][3])}</span>
          </span>
        )}
      </ReorderList>
    </div>
  );
}

function SwitchPreview({ t, dir }: PreviewProps) {
  const [on, setOn] = useState({ email: true, weekly: false });
  const [why, setWhy] = useState(false);
  const row = "flex min-h-11 items-center justify-between gap-6 text-sm font-semibold";
  return (
    <div className="pane grid w-full max-w-sm gap-3 p-5">
      <div className={row}>
        {t("Email reminders", "تذكير بالبريد")}
        <StretchSwitch dir={dir} label={t("Email reminders", "تذكير بالبريد")} checked={on.email} onChange={(email) => setOn({ ...on, email })} />
      </div>
      <div className={row}>
        {t("Weekly report", "تقرير أسبوعي")}
        <StretchSwitch dir={dir} label={t("Weekly report", "تقرير أسبوعي")} checked={on.weekly} onChange={(weekly) => setOn({ ...on, weekly })} />
      </div>
      <div className={row}>
        <span className="grid gap-0.5">
          {t("Text messages", "رسائل نصية")}
          <span role="status" className={why ? "text-xs font-medium text-danger" : "text-xs font-medium text-muted-foreground"}>
            {why ? t("Add a phone number first", "أضف رقم هاتف أولًا") : t("Not set up yet", "غير مفعّلة بعد")}
          </span>
        </span>
        <StretchSwitch dir={dir} label={t("Text messages", "رسائل نصية")} checked={false} onChange={() => {}} locked onLockedPress={() => setWhy(true)} />
      </div>
    </div>
  );
}

type SettingsTab = "alerts" | "team" | "billing";
const calmSettings = { email: true, weekly: false };

function SaveBarPreview({ t, dir }: PreviewProps) {
  const [saved, setSaved] = useState(calmSettings);
  const [draft, setDraft] = useState(calmSettings);
  const [tab, setTab] = useState<SettingsTab>("alerts");
  const count = Number(draft.email !== saved.email) + Number(draft.weekly !== saved.weekly);
  // `watch` is off here only so the preview never holds you on this page.
  const guard = useLeaveGuard(count > 0, { watch: false });
  const edit = (patch: Partial<typeof calmSettings>) => {
    guard.stay();
    setDraft({ ...draft, ...patch });
  };
  const row = "flex min-h-11 items-center justify-between gap-6 text-sm font-semibold";
  return (
    <div className="grid w-full max-w-xl gap-4">
      <p className="text-center text-sm text-muted-foreground">{t("Flip a switch, then press another tab four times.", "غيّر مفتاحًا، ثم اضغط على تبويب آخر أربع مرات.")}</p>
      <div className="pane grid min-h-[270px] content-start gap-5 p-5">
        <SegmentedControl
          dir={dir}
          label={t("Settings", "الإعدادات")}
          value={tab}
          onChange={(next) => (count ? guard.block(() => setTab(next)) : setTab(next))}
          segments={[
            { value: "alerts", label: t("Alerts", "التنبيهات") },
            { value: "team", label: t("Team", "الفريق") },
            { value: "billing", label: t("Billing", "الفواتير") },
          ]}
        />
        {tab === "alerts" ? (
          <div className="grid gap-2">
            <div className={row}>
              {t("Email reminders", "تذكير بالبريد")}
              <StretchSwitch dir={dir} label={t("Email reminders", "تذكير بالبريد")} checked={draft.email} onChange={(email) => edit({ email })} />
            </div>
            <div className={row}>
              {t("Weekly report", "تقرير أسبوعي")}
              <StretchSwitch dir={dir} label={t("Weekly report", "تقرير أسبوعي")} checked={draft.weekly} onChange={(weekly) => edit({ weekly })} />
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{tab === "team" ? t("4 people can open this workspace.", "4 أشخاص يمكنهم فتح مساحة العمل.") : t("Your next invoice is on 14 January.", "فاتورتك القادمة في 14 يناير.")}</p>
        )}
        <SaveBar
          dir={dir}
          className="static mt-auto"
          show={count > 0}
          guard={guard}
          message={count === 1 ? t("1 unsaved change", "تغيير واحد لم يُحفظ") : t("2 unsaved changes", "تغييران لم يُحفظا")}
          onSave={() => {
            guard.resume();
            setSaved(draft);
          }}
          onUndo={() => {
            guard.resume();
            setDraft(saved);
          }}
          labels={{
            save: t("Save", "حفظ"),
            undo: t("Undo", "تراجع"),
            saveAndGo: t("Save and continue", "احفظ وتابع"),
            undoAndGo: t("Undo and continue", "تراجع وتابع"),
            blocked: [
              t("Wait, you have unsaved changes.", "انتظر، لديك تغييرات لم تُحفظ."),
              t("Still not saved. Save or undo first.", "لم تُحفظ بعد. احفظ أو تراجع أولًا."),
              t("Save or undo to leave this page.", "احفظ أو تراجع لتغادر الصفحة."),
            ],
          }}
        />
      </div>
    </div>
  );
}

function NavPreview({ t }: PreviewProps) {
  const [v, setV] = useState("deals");
  return (
    <NavPills
      label={t("Main", "القائمة الرئيسية")}
      value={v}
      onSelect={setV}
      items={[
        { value: "overview", label: t("Overview", "نظرة عامة") },
        { value: "deals", label: t("Deals", "الصفقات"), badge: 12 },
        { value: "contacts", label: t("Contacts", "جهات الاتصال") },
        { value: "inbox", label: t("Inbox", "البريد"), badge: 3 },
        { value: "reports", label: t("Reports", "التقارير") },
      ]}
    />
  );
}

function SegmentedPreview({ t }: PreviewProps) {
  const [v, setV] = useState<"all" | "open" | "won" | "lost">("open");
  return (
    <SegmentedControl
      value={v}
      onChange={setV}
      label={t("Deal stage", "مرحلة الصفقة")}
      segments={[
        { value: "all", label: t("All", "الكل"), count: 86 },
        { value: "open", label: t("Open", "مفتوحة"), count: 41 },
        { value: "won", label: t("Won", "مكسوبة"), count: 32 },
        { value: "lost", label: t("Lost", "خاسرة"), count: 13 },
      ]}
    />
  );
}

function ConfirmPreview({ t, dir }: PreviewProps) {
  const [o, setO] = useState<ConfirmOptions | null>(null);
  return (
    <>
      <Button
        variant="destructive"
        onClick={() =>
          setO({
            title: t("Close this deal as lost?", "إغلاق الصفقة كخاسرة؟"),
            description: t("The deal leaves the pipeline. You can reopen it from the archive.", "ستخرج الصفقة من المسار. يمكنك إعادة فتحها من الأرشيف."),
            confirmLabel: t("Close as lost", "إغلاق كخاسرة"),
            tone: "danger",
            cancelLabel: t("Cancel", "إلغاء"),
            reasonError: t("Write a short reason.", "اكتب سببًا قصيرًا."),
            reasonLabel: t("Reason", "السبب"),
            reasonPlaceholder: t("For example: went with a competitor", "مثال: اختار العميل منافسًا"),
            onConfirm: () => {},
          })
        }
      >
        {t("Close deal", "إغلاق الصفقة")}
      </Button>
      <ConfirmDialog dir={dir} options={o} onClose={() => setO(null)} />
    </>
  );
}

const deals = (t: Say) => [
  { id: "d1", company: t("Northwind Clinics", "عيادات نورث ويند"), owner: t("Shahd Ibrahim", "شهد إبراهيم"), stage: t("Proposal", "عرض سعر"), tone: "info" as const, value: 18400, close: t("Dec 19", "19 ديسمبر"), at: 19 },
  { id: "d2", company: t("Atlas Freight", "أطلس للشحن"), owner: t("Omar Haddad", "عمر حداد"), stage: t("Negotiation", "تفاوض"), tone: "warning" as const, value: 42750, close: t("Dec 23", "23 ديسمبر"), at: 23 },
  { id: "d3", company: t("Bloom Dental", "بلوم لطب الأسنان"), owner: t("Lina Farouk", "لينا فاروق"), stage: t("Qualified", "مؤهلة"), tone: "info" as const, value: 9300, close: t("Jan 08", "8 يناير"), at: 39 },
  { id: "d4", company: t("Kestrel Labs", "معامل كيستريل"), owner: t("Youssef Nabil", "يوسف نبيل"), stage: t("Won", "مكسوبة"), tone: "success" as const, value: 27100, close: t("Dec 02", "2 ديسمبر"), at: 2 },
];

function TablePreview({ t }: PreviewProps) {
  return (
    <div className="pane w-full max-w-3xl p-4">
      <DataTable
        rows={deals(t)}
        columns={[
          { key: "company", header: t("Company", "الشركة"), sort: (r) => r.company, cell: (r) => <span className="font-semibold">{r.company}</span> },
          { key: "owner", header: t("Owner", "المسؤول"), sort: (r) => r.owner, cell: (r) => <span className="inline-flex items-center gap-2"><Avatar name={r.owner} size="sm" />{r.owner}</span> },
          { key: "stage", header: t("Stage", "المرحلة"), cell: (r) => <StatusPill tone={r.tone}>{r.stage}</StatusPill> },
          { key: "close", header: t("Close", "الإغلاق"), sort: (r) => r.at, cell: (r) => r.close },
          { key: "value", header: t("Value", "القيمة"), align: "end", sort: (r) => r.value, cell: (r) => `$${r.value.toLocaleString()}` },
        ]}
      />
    </div>
  );
}

function SearchPreview({ t }: PreviewProps) {
  const [q, setQ] = useState(t("Atlas", "أطلس"));
  return <SearchInput value={q} onChange={setQ} placeholder={t("Search contacts", "ابحث في جهات الاتصال")} label={t("Search contacts", "ابحث في جهات الاتصال")} clearLabel={t("Clear search", "مسح البحث")} />;
}

function PipelinePreview({ t }: PreviewProps) {
  const [cards, setCards] = useState<PipelineCard[]>([
    { id: "p1", column: "qualified", title: t("Bloom Dental", "بلوم لطب الأسنان"), subtitle: t("3 locations, wants a demo", "3 فروع، يريد عرضًا"), value: 9300 },
    { id: "p2", column: "qualified", title: t("Harbor Coffee", "هاربور كوفي"), subtitle: t("Inbound from webinar", "جاء من ندوة أونلاين"), value: 4800 },
    { id: "p3", column: "proposal", title: t("Northwind Clinics", "عيادات نورث ويند"), subtitle: t("Sent Monday", "أُرسل يوم الاثنين"), value: 18400 },
    { id: "p4", column: "negotiation", title: t("Atlas Freight", "أطلس للشحن"), subtitle: t("Asking for annual terms", "يطلب شروطًا سنوية"), value: 42750 },
    { id: "p5", column: "won", title: t("Kestrel Labs", "معامل كيستريل"), subtitle: t("Signed Dec 2", "تم التوقيع 2 ديسمبر"), value: 27100 },
  ]);
  return (
    <div className="w-full">
      <PipelineBoard
        columns={[
          { id: "qualified", title: t("Qualified", "مؤهلة"), tone: "var(--op-sky)" },
          { id: "proposal", title: t("Proposal", "عرض سعر"), tone: "var(--op-lemon)" },
          { id: "negotiation", title: t("Negotiation", "تفاوض"), tone: "var(--op-coral)" },
          { id: "won", title: t("Won", "مكسوبة"), tone: "var(--op-mint)" },
        ]}
        empty={t("Drop a deal here", "أفلت صفقة هنا")}
        cards={cards}
        onMove={(id, column) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, column } : c)))}
      />
    </div>
  );
}

function NotifyPreview({ t }: PreviewProps) {
  const [items, setItems] = useState<Notice[]>([
    { id: "n1", icon: <Trophy className="size-4" weight="bold" />, tone: "var(--op-mint)", title: t("Kestrel Labs signed", "وقّعت معامل كيستريل"), body: t("$27,100 annual plan, closed by Youssef", "خطة سنوية بقيمة 27,100$، أغلقها يوسف"), time: t("2 min ago", "منذ دقيقتين") },
    { id: "n2", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-sky)", title: t("Merit Bank replied", "ردّ بنك ميريت"), body: t("They want pricing for 40 seats", "يريدون سعرًا لـ 40 مستخدمًا"), time: t("18 min ago", "منذ 18 دقيقة") },
    { id: "n3", icon: <NotePencil className="size-4" weight="bold" />, tone: "var(--op-lemon)", title: t("Lina mentioned you", "ذكرتك لينا"), body: t("On Bloom Dental: can you join Thursday's demo?", "في بلوم لطب الأسنان: هل تنضم لعرض الخميس؟"), time: t("1 h ago", "منذ ساعة") },
    { id: "n4", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-coral)", title: t("Missed call from Atlas Freight", "مكالمة فائتة من أطلس للشحن"), time: t("Yesterday", "أمس"), read: true },
  ]);
  return (
    <div className="flex h-[440px] w-full items-start justify-center pt-4">
      <div className="pane inline-flex items-center gap-2 p-1.5">
        <span className="px-3 text-sm font-semibold">{t("Northstar", "نورث ستار")}</span>
        <NotificationCenter
          title={t("Notifications", "الإشعارات")}
          empty={t("You're all caught up.", "لا جديد الآن.")}
          readAllLabel={t("Mark all read", "تحديد الكل كمقروء")}
          unreadLabel={t("unread", "غير مقروء")}
          items={items}
          onRead={(id) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)))}
          onReadAll={() => setItems((xs) => xs.map((x) => ({ ...x, read: true })))}
        />
      </div>
    </div>
  );
}

function DockPreview({ t }: PreviewProps) {
  const [v, setV] = useState("overview");
  const items = [
    { value: "overview", label: t("Overview", "نظرة عامة"), icon: SquaresFour },
    { value: "orders", label: t("Orders", "الطلبات"), icon: ClipboardText, badge: 4 },
    { value: "team", label: t("Team", "الفريق"), icon: UsersThree },
    { value: "reports", label: t("Reports", "التقارير"), icon: ChartPieSlice },
    { value: "tools", label: t("Tools", "الأدوات"), icon: Wrench },
    { value: "settings", label: t("Settings", "الإعدادات"), icon: Gear },
  ];
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <SideDock label={t("Main", "القائمة الرئيسية")} items={items} value={v} onSelect={setV} />
      <SideDock label={t("Main", "القائمة الرئيسية")} items={items} value={v} onSelect={setV} orientation="horizontal" />
    </div>
  );
}

function DrawerPreview({ t, dir }: PreviewProps) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<DrawerSide>("end");
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap justify-center gap-3">
        <Option<DrawerSide>
          label={t("Side", "الجهة")}
          value={side}
          onChange={setSide}
          options={[
            { value: "start", label: t("Start", "البداية") },
            { value: "end", label: t("End", "النهاية") },
            { value: "top", label: t("Top", "أعلى") },
            { value: "bottom", label: t("Bottom", "أسفل") },
          ]}
        />
      </div>
      <Button onClick={() => setOpen(true)}>{t("Open Atlas Freight", "فتح أطلس للشحن")}</Button>
      <DetailDrawer
        open={open}
        side={side}
        dir={dir}
        onClose={() => setOpen(false)}
        closeLabel={t("Close", "إغلاق")}
        title={t("Atlas Freight", "أطلس للشحن")}
        description={t("Negotiation, owned by Omar Haddad", "تفاوض، المسؤول عمر حداد")}
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>{t("Close", "إغلاق")}</Button><Button onClick={() => setOpen(false)}>{t("Mark as won", "تحديد كمكسوبة")}</Button></>}
      >
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div className="grid gap-1"><dt className="text-muted-foreground">{t("Value", "القيمة")}</dt><dd className="text-2xl font-semibold">$42,750</dd></div>
          <div className="grid gap-1"><dt className="text-muted-foreground">{t("Close date", "تاريخ الإغلاق")}</dt><dd className="text-2xl font-semibold">{t("Dec 23", "23 ديسمبر")}</dd></div>
        </dl>
        <div className="mt-6">
          <ActivityFeed
            items={[
              { id: "x1", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-sky)", title: t("Call with Hana from Atlas", "مكالمة مع هناء من أطلس"), meta: t("Asked for annual terms", "طلبت شروطًا سنوية"), time: "8:15" },
              { id: "x2", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-lemon)", title: t("Proposal v2 sent", "تم إرسال العرض الثاني"), time: t("Mon", "الاثنين") },
            ]}
          />
        </div>
      </DetailDrawer>
    </div>
  );
}

const paletteNames: Record<Palette, [string, string]> = { opal: ["Opal", "أوبال"], mono: ["Mono", "أحادي"], pastel: ["Pastel", "باستيل"], ocean: ["Ocean", "محيط"], sage: ["Sage", "مريمية"], teal: ["Teal", "فيروزي"] };
function PalettePreview({ t }: PreviewProps) {
  const [v, setV] = useState<string>(useInitialAppearance().palette);
  return (
    <div className="w-full max-w-lg">
      <PalettePicker
        label={t("Palette", "الألوان")}
        value={v}
        onChange={(id) => {
          document.documentElement.dataset.palette = id;
          savePref(PALETTE_COOKIE, id);
          setV(id);
        }}
        options={palettes.map((p) => ({ id: p, label: t(...paletteNames[p]), colors: paletteSwatches[p] }))}
      />
    </div>
  );
}

export const previews: Record<string, (p: PreviewProps) => ReactNode> = {
  "notification-center": NotifyPreview,
  "side-dock": DockPreview,
  "detail-drawer": DrawerPreview,
  "palette-picker": PalettePreview,
  "rise-text": ({ t }) => (
    <div className="grid justify-items-center gap-4 text-center">
      <RiseText text={t("Good morning, Shahd", "صباح الخير يا شهد")} className="text-5xl font-semibold tracking-[-0.015em]" />
      <RiseText as="p" by="word" delay={0.4} text={t("Seven deals need you today.", "سبع صفقات تحتاجك اليوم.")} className="text-lg text-muted-foreground" />
    </div>
  ),
  "page-header": ({ t }) => (
    <div className="w-full max-w-3xl">
      <PageHeader
        eyebrow={t("Tuesday, December 8", "الثلاثاء 8 ديسمبر")}
        title={t("Good morning, Shahd", "صباح الخير يا شهد")}
        description={t("7 deals need you today, and Merit Bank is waiting on pricing.", "7 صفقات تحتاجك اليوم، وبنك ميريت ينتظر السعر.")}
        actions={<><Button variant="outline">{t("Export", "تصدير")}</Button><Button>{t("New deal", "صفقة جديدة")}</Button></>}
      />
    </div>
  ),
  panel: ({ t }) => (
    <Panel className="w-full max-w-md" title={t("Team quota", "هدف الفريق")} description={t("December, 18 working days left", "ديسمبر، باقي 18 يوم عمل")} action={<Button variant="outline" size="sm">{t("Details", "التفاصيل")}</Button>}>
      <p className="text-3xl font-semibold tracking-tight">$184,250 <span className="text-base font-medium text-muted-foreground">{t("of $240k", "من 240 ألف$")}</span></p>
    </Panel>
  ),
  avatar: ({ t }) => (
    <div className="grid justify-items-center gap-6">
      <div className="flex items-center gap-3">
        <Avatar name={t("Shahd Ibrahim", "شهد إبراهيم")} size="lg" />
        <Avatar name={t("Omar Haddad", "عمر حداد")} />
        <Avatar name={t("Lina Farouk", "لينا فاروق")} size="sm" />
      </div>
      <AvatarStack names={[t("Shahd Ibrahim", "شهد إبراهيم"), t("Omar Haddad", "عمر حداد"), t("Lina Farouk", "لينا فاروق"), t("Youssef Nabil", "يوسف نبيل"), t("Dina Samir", "دينا سمير"), t("Karim Adel", "كريم عادل")]} size="md" />
    </div>
  ),
  rating: ({ t }) => (
    <div className="grid gap-3">
      <Rating value={4.7} count={312} label={ratingLabel(t)} />
      <Rating value={3.5} count={48} label={ratingLabel(t)} />
      <Rating value={5} label={ratingLabel(t)} />
    </div>
  ),
  "live-pill": ({ t }) => <LivePill value={12} label={t("reps online", "مندوب متصل الآن")} />,
  "data-table": TablePreview,
  "activity-feed": ({ t }) => (
    <div className="pane w-full max-w-lg p-5">
      <ActivityFeed
        items={[
          { id: "a1", icon: <Trophy className="size-4" weight="bold" />, tone: "var(--op-mint)", title: <><b>{t("Kestrel Labs", "معامل كيستريل")}</b> {t("moved to Won", "انتقلت إلى مكسوبة")}</>, meta: t("$27,100, annual plan", "27,100$، خطة سنوية"), time: "9:42" },
          { id: "a2", icon: <Phone className="size-4" weight="bold" />, tone: "var(--op-sky)", title: <>{t("Call with", "مكالمة مع")} <b>{t("Atlas Freight", "أطلس للشحن")}</b></>, meta: t("34 min, follow up on Friday", "34 دقيقة، متابعة يوم الجمعة"), time: t("Yesterday", "أمس") },
          { id: "a3", icon: <EnvelopeSimple className="size-4" weight="bold" />, tone: "var(--op-lemon)", title: <>{t("Proposal sent to", "تم إرسال عرض إلى")} <b>{t("Northwind Clinics", "عيادات نورث ويند")}</b></>, time: t("Mon", "الاثنين") },
          { id: "a4", icon: <NotePencil className="size-4" weight="bold" />, tone: "var(--op-coral)", title: <>{t("Note on", "ملاحظة عن")} <b>{t("Bloom Dental", "بلوم لطب الأسنان")}</b></>, meta: t("Wants pricing for 3 locations", "يريد سعرًا لثلاثة فروع"), time: t("Dec 4", "4 ديسمبر") },
        ]}
      />
    </div>
  ),
  "bar-chart": ({ t }) => (
    <div className="pane w-full max-w-3xl p-5">
      <BarChart
        avgLabel={(n) => `${t("avg", "المتوسط")} ${n.toFixed(1)}`}
        valueLabel={t("Requests", "الطلبات")}
        points={[41, 41, 43, 24, 38, 47, 44, 52, 45, 50, 39, 56, 50, 63].map((v, i) => {
          const day = ((23 + i) % 30) + 1;
          const month = 23 + i >= 30 ? t("Dec", "ديسمبر") : t("Nov", "نوفمبر");
          return { label: `${day} ${month}`, short: String(day), value: v, details: [{ label: t("Offer accepted", "عرض مقبول"), value: Math.round(v * 0.66) }, { label: t("Completed", "مكتملة"), value: Math.round(v * 0.52) }] };
        })}
      />
    </div>
  ),
  "area-chart": ({ t }) => (
    <div className="pane w-full max-w-3xl p-5">
      <AreaChart
        labels={[t("Jul", "يوليو"), t("Aug", "أغسطس"), t("Sep", "سبتمبر"), t("Oct", "أكتوبر"), t("Nov", "نوفمبر"), t("Dec", "ديسمبر")].flatMap((m) => [t(`${m} 1`, `1 ${m}`), t(`${m} 15`, `15 ${m}`)])}
        series={[
          { name: t("Revenue", "الإيرادات"), values: [31, 34, 33, 38, 41, 39, 44, 47, 46, 52, 55, 61].map((v) => v * 1000) },
          { name: t("Target", "الهدف"), values: [35, 35, 37, 37, 40, 40, 43, 43, 47, 47, 52, 52].map((v) => v * 1000) },
        ]}
        format={(n) => `$${(n / 1000).toFixed(1)}k`}
      />
    </div>
  ),
  "bar-list": ({ t }) => (
    <div className="pane w-full max-w-md p-5">
      <BarList
        items={[
          { label: t("Referrals", "ترشيحات"), value: 142 },
          { label: t("Website", "الموقع"), value: 118 },
          { label: t("LinkedIn", "لينكدإن"), value: 87 },
          { label: t("Events", "فعاليات"), value: 41 },
          { label: t("Cold email", "بريد مباشر"), value: 23 },
        ]}
      />
    </div>
  ),
  gauge: ({ t }) => (
    <div className="w-[300px]">
      <Gauge value={78} delta={6} label={t("Pipeline health", "صحة المسار")} caption={t("out of 100", "من 100")} />
    </div>
  ),
  "search-input": SearchPreview,
  "pipeline-board": PipelinePreview,
  "kpi-tile": KpiPreview,
  "status-pill": StatusPreview,
  "empty-state": ({ t }) => (
    <EmptyState
      className="pane w-full max-w-md"
      icon={<MagnifyingGlass className="size-6" />}
      title={t("No contacts match", "لا توجد جهات اتصال مطابقة")}
      description={t("Try another name or clear the filters.", "جرّب اسمًا آخر أو امسح الفلاتر.")}
      action={<Button variant="outline" size="sm">{t("Clear filters", "مسح الفلاتر")}</Button>}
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
  "status-mark": MarkPreview,
  sweep: SweepPreview,
  "reorder-list": ReorderPreview,
  "stretch-switch": SwitchPreview,
  "save-bar": SaveBarPreview,
  "flow-diagram": FlowPreview,
};

const ratingLabel = (t: Say) => (v: number, n?: number) => t(`${v} out of 5${n ? `, ${n} reviews` : ""}`, `${v} من 5${n ? `، ${n} تقييم` : ""}`);

function Option<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="grid max-w-full flex-none justify-items-center gap-1.5">
      <span className="text-[11.5px] font-semibold text-faint">{label}</span>
      <SegmentedControl size="sm" label={label} value={value} onChange={onChange} segments={options} />
    </div>
  );
}

const marks = (t: Say): { tone: MarkTone; label: string }[] => [
  { tone: "success", label: t("Paid", "مدفوع") },
  { tone: "error", label: t("Failed", "فشل") },
  { tone: "warning", label: t("Due soon", "مستحق قريبًا") },
  { tone: "info", label: t("New", "جديد") },
  { tone: "loading", label: t("Saving", "جارٍ الحفظ") },
];

function MarkPreview({ t }: PreviewProps) {
  const [run, setRun] = useState(0);
  return (
    <div className="grid justify-items-center gap-9">
      <div key={run} className="flex flex-wrap justify-center gap-x-9 gap-y-6">
        {marks(t).map((m, i) => (
          <div key={m.tone} className="grid justify-items-center gap-3 text-sm font-medium">
            <StatusMark tone={m.tone} size={60} delay={i * 0.14} />
            {m.label}
          </div>
        ))}
      </div>
      <Button variant="outline" onClick={() => setRun((n) => n + 1)}>{t("Play again", "تشغيل مرة أخرى")}</Button>
    </div>
  );
}

function ToastPreview({ t, dir }: PreviewProps) {
  const [position, setPosition] = useState<ToastPosition>("bottom-center");
  const id = "opal-preview";
  const opts = { toasterId: id };
  const save = () =>
    toast.promise(new Promise((r) => setTimeout(r, 1600)), {
      loading: t("Saving changes", "جارٍ حفظ التغييرات"),
      success: t("All changes saved", "تم حفظ كل التغييرات"),
      error: t("Could not save. Try again.", "تعذّر الحفظ. حاول مرة أخرى."),
      ...opts,
    });
  return (
    <div className="grid justify-items-center gap-6">
      <div className="flex flex-wrap justify-center gap-4">
        <Option
          label={t("Position", "المكان")}
          value={position}
          onChange={setPosition}
          options={[
            { value: "top-left", label: t("Top left", "أعلى اليسار") },
            { value: "top-center", label: t("Top", "أعلى") },
            { value: "top-right", label: t("Top right", "أعلى اليمين") },
            { value: "bottom-left", label: t("Bottom left", "أسفل اليسار") },
            { value: "bottom-center", label: t("Bottom", "أسفل") },
            { value: "bottom-right", label: t("Bottom right", "أسفل اليمين") },
          ]}
        />
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button variant="outline" onClick={() => toast.success(t("Kestrel Labs moved to Won", "انتقلت معامل كيستريل إلى مكسوبة"), { ...opts, action: { label: t("Undo", "تراجع"), onClick: () => toast(t("Move undone", "تم إلغاء النقل"), opts) } })}>{t("Success with undo", "نجاح مع تراجع")}</Button>
        <Button variant="outline" onClick={() => toast.error(t("Payment failed", "فشل الدفع"), { ...opts, description: t("The card was declined. Ask for another card.", "رُفضت البطاقة. اطلب بطاقة أخرى.") })}>{t("Error", "خطأ")}</Button>
        <Button variant="outline" onClick={() => toast.warning(t("Offer expires in 10 minutes", "ينتهي العرض خلال 10 دقائق"), opts)}>{t("Warning", "تحذير")}</Button>
        <Button variant="outline" onClick={() => toast.info(t("3 new requests near you", "3 طلبات جديدة بالقرب منك"), opts)}>{t("Info", "معلومة")}</Button>
        <Button onClick={save}>{t("Save (loading)", "حفظ (تحميل)")}</Button>
      </div>
      <OpalToaster id={id} position={position} dir={dir} />
    </div>
  );
}

const i4 = "size-4";

function FlowPreview({ t, dir }: PreviewProps) {
  const [speed, setSpeed] = useState<"slow" | "normal" | "fast">("normal");
  const [hub, setHub] = useState<HubStyle>("minimal");
  const [lines, setLines] = useState<"solid" | "dashed">("solid");
  const [pulse, setPulse] = useState<"on" | "off">("on");
  const common = {
    dir,
    pulse: pulse === "on",
    pulseDuration: { slow: 4.2, normal: 2.6, fast: 1.4 }[speed],
    hubStyle: hub,
    lineStyle: lines,
  };
  return (
    <div className="grid w-full max-w-3xl gap-4">
      <div className="flex flex-wrap justify-center gap-4">
        <Option label={t("Speed", "السرعة")} value={speed} onChange={setSpeed} options={[{ value: "slow", label: t("Slow", "بطيء") }, { value: "normal", label: t("Normal", "عادي") }, { value: "fast", label: t("Fast", "سريع") }]} />
        <Option label={t("Hub", "المركز")} value={hub} onChange={setHub} options={[{ value: "minimal", label: t("Minimal", "بسيط") }, { value: "soft", label: t("Soft", "ناعم") }, { value: "ring", label: t("Ring", "حلقة") }, { value: "glow", label: t("Glow", "توهج") }]} />
        <Option label={t("Lines", "الخطوط")} value={lines} onChange={setLines} options={[{ value: "solid", label: t("Solid", "متصل") }, { value: "dashed", label: t("Dashed", "متقطع") }]} />
        <Option label={t("Pulse", "النبض")} value={pulse} onChange={setPulse} options={[{ value: "on", label: t("On", "تشغيل") }, { value: "off", label: t("Off", "إيقاف") }]} />
      </div>
      <div className="pane grid place-items-center px-4 py-8">
        <FlowDiagram
          {...common}
          width={640}
          height={280}
          nodes={[
            { id: "paid", x: 92, y: 140, label: t("Payment received", "تم استلام الدفع"), sublabel: t("Order #4821", "طلب 4821"), icon: <Receipt className={i4} weight="bold" />, tone: "var(--op-mint)" },
            { id: "hub", x: 300, y: 140, kind: "hub", label: t("Automation", "أتمتة"), icon: <Lightning className="size-5" weight="fill" />, tone: "var(--op-primary)" },
            { id: "wa", x: 520, y: 52, label: t("WhatsApp", "واتساب"), sublabel: t("Customer receipt", "إيصال العميل"), icon: <WhatsappLogo className={i4} weight="bold" />, tone: "var(--op-mint)" },
            { id: "mail", x: 520, y: 140, label: t("Email", "بريد"), sublabel: t("Invoice PDF", "فاتورة PDF"), icon: <EnvelopeSimpleOpen className={i4} weight="bold" />, tone: "var(--op-sky)" },
            { id: "crm", x: 520, y: 228, label: t("CRM", "إدارة العملاء"), sublabel: t("Deal marked paid", "تم تسجيل الدفع"), icon: <Handshake className={i4} weight="bold" />, tone: "var(--op-coral)" },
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
              { id: "db", x: 160, y: 40, label: t("Data source", "مصدر البيانات"), sublabel: "PostgreSQL", icon: <Database className={i4} weight="bold" />, tone: "var(--op-sky)" },
              { id: "hub", x: 160, y: 150, kind: "hub", label: t("Sync", "مزامنة"), icon: <ClockCounterClockwise className="size-5" weight="bold" />, tone: "var(--op-primary)" },
              { id: "cache", x: 52, y: 260, label: t("Cache", "ذاكرة مؤقتة"), icon: <HardDrives className={i4} weight="bold" />, tone: "var(--op-mint)" },
              { id: "cdn", x: 160, y: 260, label: "CDN", icon: <CloudArrowUp className={i4} weight="bold" />, tone: "var(--op-primary)" },
              { id: "bak", x: 268, y: 260, label: t("Backup", "نسخة احتياطية"), icon: <Archive className={i4} weight="bold" />, tone: "var(--op-lemon)" },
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
              { id: "req", x: 70, y: 150, label: t("Request", "طلب"), sublabel: t("Plumbing", "سباكة"), icon: <CheckSquareOffset className={i4} weight="bold" />, tone: "var(--op-primary)" },
              { id: "doc", x: 240, y: 70, kind: "card", label: t("Quote", "عرض سعر"), badge: "PDF", icon: <FilePdf className="size-3.5" weight="bold" />, tone: "var(--op-coral)" },
              { id: "chat", x: 240, y: 200, label: t("Chat", "محادثة"), icon: <ChatCircle className={i4} weight="bold" />, tone: "var(--op-sky)" },
              { id: "rev", x: 240, y: 268, label: t("Review", "تقييم"), icon: <StarIcon className={i4} weight="fill" />, tone: "var(--op-lemon)", meta: "4.9" },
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
  const lang = usePreviewLang();
  const P = previews[slug];
  if (!P) return null;
  const dir = lang === "ar" ? "rtl" : "ltr";
  // Starts again in the new language, so every entrance plays in its own direction.
  return (
    <div key={lang} lang={lang} dir={dir} className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] place-items-center">
      <P t={(en, ar) => (lang === "ar" ? ar : en)} dir={dir} />
    </div>
  );
}
