"use client";

import { useMemo, useState } from "react";
import { CalendarPlus, MapPin, Phone, Prohibit, ArrowCounterClockwise, Wrench } from "@phosphor-icons/react";
import { toast } from "sonner";
import { ConfirmDialog, type ConfirmOptions } from "@/components/admin/confirm-dialog";
import { EmptyState, Field, PersonAvatar, Pill, Rating, StatusDot } from "@/components/admin/primitives";
import { SearchInput, SelectInput } from "@/components/admin/search-input";
import { Segmented } from "@/components/admin/segmented";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { categories, categoryName, NOW, placeName, providers as seed } from "@/lib/mock-data";
import { daysUntil, formatDate, formatNumber, formatPercent } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import type { Provider } from "@/lib/types";
import { cn } from "@/lib/utils";

export type ProviderFilter = "all" | "active" | "ending" | "expired" | "suspended";

const matchers: Record<ProviderFilter, (p: Provider) => boolean> = {
  all: () => true,
  active: (p) => p.isActive && daysUntil(p.subscriptionExpiresAt) >= 0,
  ending: (p) => {
    const d = daysUntil(p.subscriptionExpiresAt);
    return p.isActive && d >= 0 && d <= 5;
  },
  expired: (p) => daysUntil(p.subscriptionExpiresAt) < 0,
  suspended: (p) => !p.isActive,
};

const MONTHS = [1, 3, 6, 12];

export function ProvidersView({ initialFilter }: { initialFilter: ProviderFilter }) {
  const { t, locale } = useI18n();
  const d = t.providers;
  const [items, setItems] = useState<Provider[]>(seed);
  const [filter, setFilter] = useState<ProviderFilter>(initialFilter);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);

  const selected = items.find((p) => p.id === selectedId) ?? null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter(
        (p) =>
          matchers[filter](p) &&
          (category === "all" || p.categoryId === category) &&
          (!q ||
            p.name.includes(q) ||
            p.phone.includes(q) ||
            p.area.includes(q) ||
            placeName(p.area, "en").toLowerCase().includes(q)),
      )
      .sort((a, b) => b.completedJobs - a.completedJobs);
  }, [items, filter, category, query]);

  const patch = (id: string, fn: (p: Provider) => Provider) =>
    setItems((prev) => prev.map((p) => (p.id === id ? fn(p) : p)));

  const extend = (p: Provider, months: number) => {
    const base = Math.max(new Date(p.subscriptionExpiresAt).getTime(), NOW.getTime());
    const next = new Date(base);
    next.setMonth(next.getMonth() + months);
    patch(p.id, (x) => ({ ...x, subscriptionExpiresAt: next.toISOString(), lastPaymentAt: NOW.toISOString() }));
    toast.success(d.toastExtended(p.name, t.applications.monthsOption(months)));
  };

  const suspend = (p: Provider) =>
    setConfirm({
      title: d.suspendTitle(p.name),
      description: d.suspendDescription,
      confirmLabel: d.suspend,
      tone: "danger",
      reasonLabel: d.suspendReason,
      reasonPlaceholder: d.suspendPlaceholder,
      onConfirm: () => {
        patch(p.id, (x) => ({ ...x, isActive: false }));
        toast.success(d.toastSuspended(p.name));
      },
    });

  const reactivate = (p: Provider) => {
    patch(p.id, (x) => ({ ...x, isActive: true }));
    toast.success(d.toastReactivated(p.name));
  };

  const subCell = (p: Provider) => {
    const days = daysUntil(p.subscriptionExpiresAt);
    const date = formatDate(p.subscriptionExpiresAt, locale);
    if (days < 0) return <Pill tone="danger">{d.subEnded(date)}</Pill>;
    if (days <= 5) return <Pill tone="warning">{d.subEnds(date)}</Pill>;
    return <span className="caption-2 text-muted-foreground">{d.subEnds(date)}</span>;
  };

  const stateCell = (p: Provider) =>
    !p.isActive ? (
      <StatusDot tone="danger">{d.suspended}</StatusDot>
    ) : p.isAvailable ? (
      <StatusDot tone="success">{d.available}</StatusDot>
    ) : (
      <StatusDot tone="neutral">{d.unavailable}</StatusDot>
    );

  const winRate = (p: Provider) => p.offersWon / Math.max(1, p.offersSent);

  return (
    <>
      <div className="flex flex-col gap-4">
        <Segmented
          label={d.filterLabel}
          value={filter}
          onChange={setFilter}
          segments={(
            [
              ["all", d.fAll],
              ["active", d.fActive],
              ["ending", d.fEnding],
              ["expired", d.fExpired],
              ["suspended", d.fSuspended],
            ] as const
          ).map(([value, label]) => ({ value, label, count: items.filter(matchers[value]).length }))}
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder={d.searchPlaceholder} label={t.common.search} />
          <SelectInput
            value={category}
            onChange={setCategory}
            label={t.orders.allCategories}
            options={[
              { value: "all", label: t.orders.allCategories },
              ...categories.map((c) => ({ value: c.id, label: locale === "en" ? c.nameEn : c.name })),
            ]}
          />
          <p className="caption-2 text-muted-foreground sm:ms-auto">{d.count(visible.length)}</p>
        </div>
      </div>

      <section className="overflow-hidden pane rise-in">
        {visible.length === 0 ? (
          <EmptyState
            icon={<Wrench className="size-6" />}
            title={t.common.noResults}
            description={t.common.noResultsHint}
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilter("all");
                  setCategory("all");
                  setQuery("");
                }}
              >
                {t.common.clearFilters}
              </Button>
            }
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[920px]">
                <thead className="bg-surface-2">
                  <tr className="caption-4 text-muted-foreground">
                    <th className="px-6 py-3 text-start font-medium">{d.colProvider}</th>
                    <th className="px-3 py-3 text-start font-medium">{d.colCategory}</th>
                    <th className="px-3 py-3 text-start font-medium">{d.colArea}</th>
                    <th className="px-3 py-3 text-start font-medium">{d.colRating}</th>
                    <th className="px-3 py-3 text-start font-medium">{d.colJobs}</th>
                    <th className="px-3 py-3 text-start font-medium">{d.colWin}</th>
                    <th className="px-3 py-3 text-start font-medium">{d.colSubscription}</th>
                    <th className="px-6 py-3 text-start font-medium">{d.colState}</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedId(p.id)}
                      className={cn(
                        "row-hover cursor-pointer border-t",
                        !p.isActive && "opacity-70",
                      )}
                    >
                      <td className="px-6 py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedId(p.id)}
                          className="flex items-center gap-3 rounded-md text-start outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          <PersonAvatar name={p.name} size="sm" />
                          <span className="flex flex-col">
                            <span className="body-4 text-ink">{p.name}</span>
                            <span className="num caption-5 text-muted-foreground" dir="ltr">
                              {p.phone}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="px-3 py-3 body-6">{categoryName(p.categoryId, locale)}</td>
                      <td className="px-3 py-3 body-6">{placeName(p.area, locale)}</td>
                      <td className="px-3 py-3">
                        <Rating value={p.rating} count={p.reviewsCount} newLabel={t.common.newBadge} />
                      </td>
                      <td className="num px-3 py-3 body-6">{p.completedJobs}</td>
                      <td className="num px-3 py-3 body-6">{formatPercent(winRate(p), locale)}</td>
                      <td className="px-3 py-3">{subCell(p)}</td>
                      <td className="px-6 py-3">{stateCell(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="flex flex-col md:hidden">
              {visible.map((p, i) => (
                <li key={p.id} className={i > 0 ? "border-t" : undefined}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className="flex w-full items-center gap-3 p-4 text-start outline-none active:bg-muted/60 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50"
                  >
                    <PersonAvatar name={p.name} />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="body-4 truncate text-ink">{p.name}</span>
                      <span className="caption-5 truncate text-muted-foreground">
                        {categoryName(p.categoryId, locale)} · {placeName(p.area, locale)}
                      </span>
                      <Rating value={p.rating} count={p.reviewsCount} newLabel={t.common.newBadge} />
                    </div>
                    {stateCell(p)}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent
          side={locale === "ar" ? "left" : "right"}
          className="w-full gap-0 overflow-y-auto p-0 data-[side=left]:sm:max-w-lg data-[side=right]:sm:max-w-lg"
        >
          {selected && (
            <div className="flex flex-col gap-6 p-6">
              <div className="flex items-start gap-4 pe-10">
                <PersonAvatar name={selected.name} size="lg" />
                <div className="flex min-w-0 flex-col gap-1">
                  <SheetTitle className="heading-6 text-ink">{selected.name}</SheetTitle>
                  <SheetDescription className="caption-2 text-muted-foreground">
                    {categoryName(selected.categoryId, locale)} · {d.joined(formatDate(selected.joinedAt, locale))}
                  </SheetDescription>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {stateCell(selected)}
                    <Rating value={selected.rating} count={selected.reviewsCount} newLabel={t.common.newBadge} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full well px-3 py-1 caption-4">
                  <MapPin className="size-3.5" />
                  {placeName(selected.area, locale)}, {placeName(selected.governorate, locale)}
                </span>
                <a
                  href={`tel:${selected.phone}`}
                  className="press inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 caption-4 text-accent-foreground outline-none hover:bg-[#d3f3f8] focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Phone className="size-3.5" />
                  {d.contact}
                  <span className="num" dir="ltr">{selected.phone}</span>
                </a>
              </div>

              <section className="flex flex-col gap-3">
                <h3 className="title-4 text-muted-foreground">{d.performance}</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    [d.offersSent, formatNumber(selected.offersSent, locale)],
                    [d.offersWon, formatNumber(selected.offersWon, locale)],
                    [d.winRate, formatPercent(winRate(selected), locale)],
                    [d.completed, formatNumber(selected.completedJobs, locale)],
                  ].map(([label, value]) => (
                    <div key={label} className="flex flex-col gap-1 rounded-[16px] well p-4">
                      <span className="caption-4 text-muted-foreground">{label}</span>
                      <span className="heading-6 text-ink">{value}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="flex flex-col gap-4 rounded-[16px] bg-glass-2 p-4 shadow-[inset_0_0_0_1px_var(--op-line)]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="title-3 text-ink">{d.subscription}</h3>
                  {subCell(selected)}
                </div>
                <dl className="grid grid-cols-2 gap-4">
                  <Field label={d.expiresOn}>
                    <span className="num">{formatDate(selected.subscriptionExpiresAt, locale)}</span>
                  </Field>
                  <Field label={d.lastPayment}>
                    <span className="num">
                      {selected.lastPaymentAt ? formatDate(selected.lastPaymentAt, locale) : "—"}
                    </span>
                  </Field>
                </dl>
                <div className="flex flex-col gap-2">
                  <p className="caption-4 text-muted-foreground">{d.extend}</p>
                  <div className="flex flex-wrap gap-2">
                    {MONTHS.map((m) => (
                      <Button key={m} variant="outline" size="sm" onClick={() => extend(selected, m)}>
                        <CalendarPlus className="size-4" />
                        {t.applications.monthsOption(m)}
                      </Button>
                    ))}
                  </div>
                </div>
              </section>

              <div>
                {selected.isActive ? (
                  <Button variant="destructive" onClick={() => suspend(selected)}>
                    <Prohibit className="size-4" />
                    {d.suspend}
                  </Button>
                ) : (
                  <Button onClick={() => reactivate(selected)}>
                    <ArrowCounterClockwise className="size-4" />
                    {d.reactivate}
                  </Button>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
      <ConfirmDialog options={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
