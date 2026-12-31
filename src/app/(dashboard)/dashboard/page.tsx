import Link from "next/link";
import {
  ArrowLeft,
  CalendarX,
  Prohibit,
  UserPlus,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { OverviewTiles } from "@/components/overview/tiles";
import { LivePill, OverviewActions, RequestsChart, ScoreCard } from "@/components/overview/widgets";
import { PageHeader, Panel, Pill, StatusDot } from "@/components/admin/primitives";
import { categoryName, daily, orders, placeName } from "@/lib/mock-data";
import { attentionItems, categoryHealth, coverageScore, overviewStats, tileSeries } from "@/lib/stats";
import { orderTone, timeAgo } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

// Reads the language cookie (and later the admin session) on every request.
export const instant = false;

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t.overview.title };
}

function AttentionRow({
  href,
  icon,
  tone,
  title,
  detail,
  count,
}: {
  href: string;
  icon: ReactNode;
  tone: "danger" | "warning" | "brand";
  title: string;
  detail: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      className="press group flex items-center gap-3 rounded-[16px] bg-glass-2 p-3 shadow-[inset_0_0_0_1px_var(--op-line)] hover:bg-glass-3"
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full",
          tone === "danger" && "bg-danger-soft text-danger",
          tone === "warning" && "bg-warning-soft text-warning",
          tone === "brand" && "bg-brand-soft text-accent-foreground",
        )}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="truncate text-xs text-faint">{detail}</p>
      </div>
      <span className="text-[22px] font-semibold tracking-[-0.005em]">{count}</span>
      <ArrowLeft className="size-4 text-faint transition-transform duration-300 ease-soft ltr:rotate-180 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
    </Link>
  );
}

export default async function OverviewPage() {
  const { t, locale } = await getI18n();
  const o = t.overview;
  const s = overviewStats();
  const series = tileSeries();
  const cov = coverageScore();
  const a = attentionItems();
  const health = categoryHealth().slice(0, 7);
  const weak = health.filter((c) => c.coverage < 0.7 || c.providers < 2).slice(0, 2);
  const latest = orders.slice(0, 6);
  const attentionTotal =
    a.staleOpen.length + a.pendingCancellations.length + a.endingSubs.length + a.pendingApps.length;

  return (
    <>
      <PageHeader title={o.title} actions={<LivePill value={s.openNow} label={t.nav.liveNow} />} />
      <OverviewActions daily={daily} />

      <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
        <OverviewTiles
          d={{
            requestsToday: s.requestsToday,
            requestsDelta: s.requestsDelta,
            acceptRate: s.acceptRate,
            acceptDelta: s.acceptRate - s.acceptRatePrev,
            openNow: s.openNow,
            openNoOffers: s.openNoOffers,
            avgFirstOffer: s.avgFirstOfferMinutes,
            avgOffers: s.avgOffers,
            ...series,
          }}
        />

        <ScoreCard
          score={cov.score}
          scoreD={cov.delta}
          weakNames={weak.map((c) => categoryName(c.id, locale))}
        />

        <section className="pane rise-in col-span-12 p-5 max-sm:p-4 xl:col-span-8" style={{ animationDelay: "140ms" }}>
          <RequestsChart daily={daily} />
        </section>

        <Panel
          className="col-span-12 xl:col-span-7"
          title={o.healthTitle}
          description={o.healthDescription}
          bodyClassName="px-0 pb-2 pt-4"
        >
          <div className="thin-scroll overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-[13.5px]">
              <thead>
                <tr className="bg-surface-2 text-xs text-muted-foreground">
                  <th className="border-b px-5 py-2.5 text-start font-semibold">{o.colCategory}</th>
                  <th className="border-b px-3 py-2.5 text-start font-semibold">{o.colRequests}</th>
                  <th className="border-b px-3 py-2.5 text-start font-semibold">{o.colProviders}</th>
                  <th className="border-b px-3 py-2.5 text-start font-semibold">{o.colOffersPer}</th>
                  <th className="border-b px-5 py-2.5 text-start font-semibold">{o.colCoverage}</th>
                </tr>
              </thead>
              <tbody>
                {health.map((c) => {
                  const isWeak = c.coverage < 0.7 || c.providers < 2;
                  return (
                    <tr key={c.id} className="row-hover border-b last:border-b-0">
                      <td className="px-5 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <span className="font-semibold">{categoryName(c.id, locale)}</span>
                          {isWeak && <Pill tone="warning">{o.needsProviders}</Pill>}
                        </div>
                      </td>
                      <td className="px-3 py-3">{c.requests}</td>
                      <td className="px-3 py-3">{c.providers}</td>
                      <td className="px-3 py-3">{c.avgOffers.toFixed(1)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="well h-2 w-24 overflow-hidden rounded-full">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.round(c.coverage * 100)}%`,
                                background: isWeak ? "var(--op-c5)" : "var(--op-c1)",
                              }}
                            />
                          </div>
                          <span className="w-10 font-semibold">{Math.round(c.coverage * 100)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          className="col-span-12 xl:col-span-5"
          title={o.attentionTitle}
          description={o.attentionCount(attentionTotal)}
          bodyClassName="flex flex-col gap-2"
        >
          <AttentionRow
            href="/orders?filter=no_offers"
            icon={<WarningCircle className="size-5" />}
            tone="danger"
            title={o.staleTitle}
            detail={o.staleDetail}
            count={a.staleOpen.length}
          />
          <AttentionRow
            href="/orders?filter=cancellation"
            icon={<Prohibit className="size-5" />}
            tone="warning"
            title={o.cancelTitle}
            detail={o.cancelDetail}
            count={a.pendingCancellations.length}
          />
          <AttentionRow
            href="/applications"
            icon={<UserPlus className="size-5" />}
            tone="brand"
            title={o.appsTitle}
            detail={
              a.pendingApps[0]
                ? o.appsDetail(a.pendingApps[0].name, timeAgo(a.pendingApps[0].submittedAt, locale))
                : o.appsNone
            }
            count={a.pendingApps.length}
          />
          <AttentionRow
            href="/providers?filter=ending"
            icon={<CalendarX className="size-5" />}
            tone="warning"
            title={o.subsTitle}
            detail={o.subsDetail}
            count={a.endingSubs.length}
          />
        </Panel>

        <Panel
          className="col-span-12"
          title={o.latestTitle}
          action={
            <Link
              href="/orders"
              className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-glass-2 px-[13px] text-[12.5px] font-semibold shadow-[inset_0_0_0_1px_var(--op-line-2)] hover:bg-glass-3"
            >
              {o.allOrders}
              <ArrowLeft className="size-3.5 ltr:rotate-180" />
            </Link>
          }
          bodyClassName="grid gap-x-6 pt-3 md:grid-cols-2"
        >
          {latest.map((order) => (
            <Link
              key={order.id}
              href={`/orders?id=${order.id}`}
              className="row-hover -mx-2 flex items-center gap-3 rounded-[14px] border-b px-2 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-faint">{order.code}</span>
                  <span className="truncate font-semibold">{categoryName(order.categoryId, locale)}</span>
                </div>
                <p className="truncate text-xs text-faint">
                  {placeName(order.area, locale)} · {o.offersCount(order.offers.length)} · {timeAgo(order.createdAt, locale)}
                </p>
              </div>
              <StatusDot tone={orderTone[order.status]}>{t.status.order[order.status]}</StatusDot>
            </Link>
          ))}
        </Panel>
      </div>
    </>
  );
}
