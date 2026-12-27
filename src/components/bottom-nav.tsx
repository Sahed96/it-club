"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/components/top-nav";
import { STR, useLang } from "@/lib/i18n";
import { dashboardHref } from "@/lib/store";

// Advanced floating bottom navigation (mobile web-app feel) — a white
// pill floating above the bottom edge, mobile-only (PC uses the top
// navigation). The active tab is one big filled navy circle that slides
// smoothly from item to item (a single indicator, translated with a
// springy curve). The circle stays INSIDE the pill — it never pops up
// above it, so it can never cover the footer or page content above.
// Language and theme toggles live in the mobile utility bar under the
// banner (see layout.tsx), never in this pill, so the four tabs always
// have room and no label is ever squeezed or cut.
export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLang();
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex(({ href }) => pathname === href),
  );
  const ActiveIcon = NAV_ITEMS[activeIndex].icon;

  return (
    <nav
      className="fixed inset-x-0 bottom-3 z-50 mx-auto flex h-[76px] w-[calc(100%-24px)] max-w-[400px] items-center rounded-full border border-slate-200 bg-white px-2 shadow-[0_8px_30px_rgba(27,58,155,0.25)] md:hidden dark:border-slate-700 dark:bg-slate-900 dark:shadow-[0_8px_30px_rgba(0,0,0,0.55)]"
      aria-label="মোবাইল মেনু"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="relative flex flex-1 items-center self-stretch">
        {/* The one sliding circle — centred on the active item, fully
            inside the pill (its 56px fits the 76px pill with room). */}
        <span
          aria-hidden
          className="bottom-pill-circle absolute top-1/2 z-10 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-[#1b3a9b] text-white shadow-lg ring-4 ring-white dark:ring-slate-900"
          style={{ left: `calc(${activeIndex * 25}% + 12.5% - 28px)` }}
        >
          <ActiveIcon className="h-6 w-6" strokeWidth={2.2} />
        </span>
        {NAV_ITEMS.map(({ href, key, icon: Icon }, i) => {
          const active = i === activeIndex;
          const isStatus = key === "status";
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={
                isStatus
                  ? (e) => {
                      e.preventDefault();
                      router.push(dashboardHref());
                    }
                  : undefined
              }
              className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1"
            >
              {/* Icon slot — the active icon is invisible (the circle
                  shows it); the slot keeps every item the same height,
                  and the active item gets a small dot in it. */}
              <span className="relative flex h-[22px] w-[22px] items-center justify-center">
                <Icon
                  className={cn(
                    "h-[22px] w-[22px]",
                    active ? "text-transparent" : "text-slate-500 dark:text-slate-400",
                  )}
                  strokeWidth={2.2}
                  aria-hidden
                />
                {active && (
                  <span className="absolute h-1.5 w-1.5 rounded-full bg-[#1b3a9b] dark:bg-[#7aa2f0]" />
                )}
              </span>
              <span
                className={cn(
                  "truncate text-[10px] leading-tight font-bold",
                  active
                    ? "text-[#1b3a9b] dark:text-[#9db1e8]"
                    : "text-slate-500 dark:text-slate-400",
                )}
              >
                {t(STR.nav[key])}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
