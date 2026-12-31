"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  Bell,
  CaretDown,
  Check,
  LockSimple,
  Moon,
  Palette as PaletteIcon,
  SignOut,
  Sun,
  Translate,
  type Icon,
} from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n/client";
import { useInitialAppearance } from "@/lib/appearance-client";
import {
  palettes,
  paletteSwatches,
  PALETTE_COOKIE,
  savePref,
  THEME_COOKIE,
  type Palette,
  type Theme,
} from "@/lib/prefs";
import { cn } from "@/lib/utils";
import { revealTheme } from "@/registry/opal/theme-toggle";
import { Logo } from "./logo";
import { CALM, EXPO, IN_OUT } from "./motion";
import { laterNav, mainNav, type NavItem } from "./nav";

const isActive = (pathname: string, href: string) =>
  href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

/* ------------------------------------------------------------------ pill tabs */
/**
 * Primary navigation. A dark pill sits under the current tab; its two edges
 * travel separately so it stretches toward the new tab.
 */
function NavPills({ onMore, moreOpen }: { onMore: () => void; moreOpen: boolean }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const track = useRef<HTMLDivElement>(null);
  const l = useMotionValue(0);
  const r = useMotionValue(0);
  const top = useMotionValue(0);
  const bottom = useMotionValue(0);
  const op = useMotionValue(0);
  const clip = useTransform([l, r, top, bottom], ([a, c, d, e]) => `inset(${d}px ${c}px ${e}px ${a}px round 999px)`);
  const prev = useRef<[number, number] | null>(null);
  const reduce = useReducedMotion();
  const current = mainNav.find((n) => isActive(pathname, n.href))?.href ?? null;

  const place = useCallback(
    (animated: boolean) => {
      const box = track.current;
      if (!box) return;
      const el = current ? box.querySelector<HTMLElement>(`[data-tab="${current}"]`) : null;
      if (!el || !el.offsetWidth) {
        animate(op, 0, { duration: 0.2 });
        prev.current = null;
        return;
      }
      const W = box.scrollWidth;
      const H = box.offsetHeight;
      const L0 = el.offsetLeft;
      const R0 = W - (el.offsetLeft + el.offsetWidth);
      top.set(el.offsetTop);
      bottom.set(H - (el.offsetTop + el.offsetHeight));
      const p = prev.current;
      prev.current = [L0, R0];
      if (!animated || reduce || !p) {
        l.set(L0);
        r.set(R0);
        op.set(1);
        return;
      }
      const right = L0 > p[0];
      animate(l, L0, { duration: right ? 0.55 : 0.36, ease: right ? IN_OUT : CALM });
      animate(r, R0, { duration: right ? 0.36 : 0.55, ease: right ? CALM : IN_OUT });
    },
    [current, reduce, l, r, top, bottom, op],
  );
  useLayoutEffect(() => place(true), [place]);
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [place]);

  const row = (copy: boolean) => (
    <>
      {mainNav.map((item) => {
        const label = t.nav[item.label] as string;
        const cls = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-[13.5px] font-semibold";
        const inner = (
          <>
            {label}
            {item.badge ? (
              <span
                className={cn(
                  "min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-4",
                  copy ? "bg-white/20 dark:bg-black/15" : "well",
                )}
              >
                {item.badge}
              </span>
            ) : null}
          </>
        );
        return copy ? (
          <span key={item.href} className={cls}>
            {inner}
          </span>
        ) : (
          <Link
            key={item.href}
            href={item.href}
            data-tab={item.href}
            aria-current={current === item.href ? "page" : undefined}
            className={cn(cls, "relative z-[1] transition-colors", current !== item.href && "hover:bg-well")}
          >
            {inner}
          </Link>
        );
      })}
      {copy ? (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-[13.5px] font-semibold">
          {t.nav.more}
          <CaretDown className="size-3.5" />
        </span>
      ) : (
        <button
          type="button"
          onClick={onMore}
          aria-expanded={moreOpen}
          aria-haspopup="menu"
          className="relative z-[1] inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition-colors hover:bg-well"
        >
          {t.nav.more}
          <CaretDown className={cn("size-3.5 transition-transform", moreOpen && "rotate-180")} />
        </button>
      )}
    </>
  );

  return (
    <nav
      aria-label={t.nav.main}
      className="noscroll min-w-0 max-w-full overflow-x-auto rounded-full bg-glass shadow-[inset_0_0_0_1px_var(--op-rim)]"
    >
      <div ref={track} className="relative flex w-max gap-0.5 p-1">
        {row(false)}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] flex gap-0.5 bg-pill p-1 text-on-pill"
          style={{ clipPath: clip, opacity: op }}
        >
          {row(true)}
        </motion.span>
      </div>
    </nav>
  );
}

/** Phase two pages: listed, locked until they are built. */
function MoreMenu({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-more]")) onClose();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [onClose]);
  return (
    <motion.div
      ref={ref}
      role="menu"
      data-more=""
      className="float absolute end-0 top-[calc(100%+10px)] z-50 w-64 rounded-[20px] p-1.5"
      initial={{ opacity: 0, y: -6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.14 } }}
      transition={{ duration: 0.3, ease: CALM }}
    >
      <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-faint">{t.nav.later}</p>
      {laterNav.map((item) => {
        const Icon = item.icon;
        return (
          <span
            key={item.href}
            role="menuitem"
            aria-disabled="true"
            className="flex h-11 cursor-not-allowed items-center gap-3 rounded-[14px] px-3 text-[14px] font-semibold text-muted-foreground"
          >
            <Icon className="size-[18px]" />
            {t.nav[item.label] as string}
            <LockSimple className="ms-auto size-3.5 opacity-55" />
          </span>
        );
      })}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ appearance */
function useAppearance() {
  const initial = useInitialAppearance();
  const [theme, setThemeState] = useState<Theme>(initial.theme);
  const [palette, setPaletteState] = useState<Palette>(initial.palette);
  const setTheme = (next: Theme) => {
    document.documentElement.dataset.theme = next;
    savePref(THEME_COOKIE, next);
    setThemeState(next);
  };
  const setPalette = (next: Palette) => {
    document.documentElement.dataset.palette = next;
    savePref(PALETTE_COOKIE, next);
    setPaletteState(next);
  };
  return { theme, palette, setTheme, setPalette };
}

function AppearancePanel({
  theme,
  palette,
  onTheme,
  onPalette,
}: {
  theme: Theme;
  palette: Palette;
  onTheme: (t: Theme) => void;
  onPalette: (p: Palette) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="grid gap-4 p-4">
      <p className="text-sm font-bold">{t.nav.appearance}</p>
      <div className="grid gap-2">
        <p className="caption-1 text-muted-foreground">{t.nav.theme}</p>
        <div className="well grid grid-cols-2 gap-1 rounded-full p-[3px]" role="radiogroup" aria-label={t.nav.theme}>
          {(["light", "dark"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={theme === m}
              onClick={() => onTheme(m)}
              className={cn(
                "inline-flex h-8 items-center justify-center gap-1.5 rounded-full text-[12.5px] font-semibold transition-colors",
                theme === m ? "bg-glass-3 shadow-[0_2px_8px_rgba(20,40,56,.1)] dark:bg-white/15" : "text-muted-foreground",
              )}
            >
              {m === "light" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              {m === "light" ? t.nav.light : t.nav.dark}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-2">
        <p className="caption-1 text-muted-foreground">{t.nav.palette}</p>
        <div role="radiogroup" aria-label={t.nav.palette} className="grid grid-cols-2 gap-2">
          {palettes.map((p) => {
            const on = p === palette;
            return (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onPalette(p)}
                className={cn(
                  "relative flex items-center gap-2.5 rounded-[14px] p-2 pe-3 text-[13px] font-semibold transition-[background-color,box-shadow] duration-300",
                  on
                    ? "bg-glass-3 shadow-[inset_0_0_0_1.5px_var(--op-text)]"
                    : "bg-glass-2 shadow-[inset_0_0_0_1px_var(--op-line-2)] hover:bg-glass-3",
                )}
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 flex-none grid-cols-2 overflow-hidden rounded-[10px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]"
                >
                  {paletteSwatches[p].map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </span>
                {t.nav.paletteNames[p]}
                {on && (
                  <span className="ms-auto grid size-[18px] place-items-center rounded-full bg-pill text-on-pill">
                    <Check weight="bold" className="size-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="caption-5 text-faint">{t.nav.paletteHint}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ dock */
function DockButton({
  icon: Icon,
  label,
  onClick,
  href,
  current,
  expanded,
  badge,
  dot,
  className,
}: {
  icon: Icon;
  label: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  href?: string;
  current?: boolean;
  expanded?: boolean;
  badge?: number;
  dot?: boolean;
  className?: string;
}) {
  const inner = (
    <>
      <Icon className="size-[18px]" />
      {badge ? (
        <span className="absolute end-px top-0.5 h-[18px] min-w-[18px] rounded-full bg-coral px-[5px] text-center text-[11px] font-bold leading-[18px] text-[#14202a]">
          {badge}
        </span>
      ) : null}
      {dot && (
        <span className="absolute end-[11px] top-[10px] size-2 rounded-full bg-danger shadow-[0_0_0_2px_var(--op-dock)]" aria-hidden="true" />
      )}
      <span className="dock-tip">{label}</span>
    </>
  );
  if (href) {
    return (
      <Link href={href} aria-label={label} aria-current={current ? "page" : undefined} className={cn("dock-btn", className)}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-expanded={expanded}
      className={cn("dock-btn", className)}
    >
      {inner}
    </button>
  );
}

type Pop = "bell" | "appearance" | null;

function Dock() {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [pop, setPop] = useState<Pop>(null);
  const [unread, setUnread] = useState(true);
  const look = useAppearance();

  useEffect(() => {
    if (!pop) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPop(null);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-dock]")) setPop(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [pop]);

  const toggleLang = () => {
    savePref("opal-locale", locale === "ar" ? "en" : "ar");
    startTransition(() => router.refresh());
  };

  return (
    <div className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:inset-x-auto lg:bottom-0 lg:start-5 lg:top-0 lg:items-center">
      <motion.nav
        aria-label={t.nav.tools}
        data-dock=""
        className="relative flex gap-1 rounded-full bg-[var(--op-dock)] p-1.5 text-[var(--op-on-dock)] shadow-[0_20px_40px_-18px_rgba(10,20,30,.5)] lg:flex-col lg:p-2 dark:shadow-[inset_0_0_0_1px_var(--op-line),0_20px_40px_-18px_rgba(0,0,0,.6)] dark:backdrop-blur-[18px]"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: EXPO, delay: 0.1 }}
      >
        {/* Phones: the main pages live on the dock */}
        {mainNav.map((item: NavItem) => (
          <DockButton
            key={item.href}
            icon={item.icon}
            label={t.nav[item.label] as string}
            href={item.href}
            current={isActive(pathname, item.href)}
            badge={item.badge}
            className="lg:hidden"
          />
        ))}
        <span className="mx-1 my-2.5 w-px bg-white/15 lg:hidden" aria-hidden="true" />

        <DockButton
          icon={PaletteIcon}
          label={t.nav.appearance}
          onClick={() => setPop((p) => (p === "appearance" ? null : "appearance"))}
          expanded={pop === "appearance"}
        />
        <DockButton icon={Translate} label={t.common.languageLabel} onClick={toggleLang} className="max-lg:hidden" />
        <span className="mx-1 my-2.5 w-px bg-white/15 lg:mx-2.5 lg:my-1 lg:h-px lg:w-auto" aria-hidden="true" />
        <DockButton
          icon={Bell}
          label={t.nav.notificationsTitle}
          onClick={() => setPop((p) => (p === "bell" ? null : "bell"))}
          expanded={pop === "bell"}
          dot={unread}
        />
        <DockButton
          icon={look.theme === "dark" ? Sun : Moon}
          label={look.theme === "dark" ? t.nav.toLight : t.nav.toDark}
          onClick={(e) => revealTheme(e.currentTarget, () => look.setTheme(look.theme === "dark" ? "light" : "dark"))}
          className="max-lg:hidden"
        />
        <DockButton icon={SignOut} label={t.nav.signOut} href="/login" className="max-lg:hidden" />

        <AnimatePresence>
          {pop && (
            <div className="absolute w-[min(340px,calc(100vw-24px))] max-lg:bottom-[calc(100%+10px)] max-lg:left-1/2 max-lg:-translate-x-1/2 lg:start-[calc(100%+14px)] lg:top-1/2 lg:-translate-y-1/2">
              <motion.div
                role="dialog"
                aria-label={pop === "bell" ? t.nav.notificationsTitle : t.nav.appearance}
                className="float overflow-hidden rounded-[22px] text-ink"
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.15 } }}
                transition={{ duration: 0.35, ease: CALM }}
              >
                {pop === "appearance" ? (
                  <AppearancePanel
                    theme={look.theme}
                    palette={look.palette}
                    onTheme={look.setTheme}
                    onPalette={look.setPalette}
                  />
                ) : (
                  <>
                    <div className="flex items-center justify-between border-b px-4 py-3.5">
                      <b className="text-sm font-bold">{t.nav.notificationsTitle}</b>
                      <button
                        type="button"
                        className="text-[12.5px] font-semibold text-accent-foreground hover:underline"
                        onClick={() => setUnread(false)}
                      >
                        {t.nav.markRead}
                      </button>
                    </div>
                    <ul>
                      {t.nav.notices.map((n, i) => (
                        <li
                          key={i}
                          className={cn(
                            "flex gap-[11px] border-b px-4 py-3 last:border-b-0",
                            unread && i < 3 && "bg-[color-mix(in_srgb,var(--op-primary-soft)_55%,transparent)]",
                          )}
                        >
                          <span className="well grid size-8 flex-none place-items-center rounded-full text-brand">
                            <Bell className="size-4" />
                          </span>
                          <p className="text-[13.5px]">{n}</p>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}

/* ------------------------------------------------------------------ top bar */
function Topbar() {
  const { t } = useI18n();
  const [more, setMore] = useState(false);
  return (
    <motion.header
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 px-4 pb-3 pt-4 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:gap-5 lg:pb-5 lg:pe-7 lg:ps-[104px] lg:pt-[22px]"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EXPO }}
    >
      <Link href="/dashboard" className="inline-flex min-w-0 items-center gap-2.5 rounded-[14px]" aria-label={t.meta.brand}>
        <span className="grid size-10 flex-none place-items-center rounded-[13px] bg-pill text-on-pill">
          <Logo className="size-5" />
        </span>
        <span className="grid min-w-0 leading-[1.2]">
          <b className="truncate text-[17px] font-bold tracking-[-0.005em] max-md:text-[15px]">{t.meta.brand}</b>
          <small className="whitespace-nowrap text-xs text-muted-foreground max-xl:hidden">{t.nav.brandSub}</small>
        </span>
      </Link>
      <div className="relative hidden min-w-0 justify-self-center lg:block" data-more="">
        <NavPills onMore={() => setMore((m) => !m)} moreOpen={more} />
        <AnimatePresence>{more && <MoreMenu onClose={() => setMore(false)} />}</AnimatePresence>
      </div>
      <div className="flex items-center gap-2.5 justify-self-end">
        <span
          className="grid size-11 place-items-center rounded-full bg-glass-2 p-0.5 shadow-[inset_0_0_0_1px_var(--op-rim)]"
          title={`${t.nav.signedInAs} ${t.nav.adminName}`}
        >
          <span className="av size-[38px] text-xs" style={{ ["--h" as string]: "206" }}>
            {t.nav.adminName[0]}
          </span>
        </span>
      </div>
    </motion.header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto flex w-full max-w-[100rem] flex-col lg:h-dvh">
      <Dock />
      <Topbar />
      <main
        id="main"
        className="thin-scroll min-w-0 flex-1 px-4 pb-[120px] sm:px-6 lg:overflow-y-auto lg:pb-10 lg:pe-7 lg:ps-[104px]"
      >
        <div className="flex flex-col gap-4">{children}</div>
      </main>
    </div>
  );
}
