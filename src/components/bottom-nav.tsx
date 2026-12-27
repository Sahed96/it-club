"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaTachometerAlt } from "react-icons/fa";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, useNavAuth } from "@/components/top-nav";
import { STR, useLang } from "@/lib/i18n";
import { resolveDashboardHref } from "@/lib/store";

// Mobile bottom navigation: a full-width sticky bar (Bootstrap-style),
// four equal tabs with icon + label, nothing squeezed. The active tab
// gets a soft navy pill behind its icon. When logged in, the last tab
// becomes a green ড্যাশবোর্ড button instead of লগইন. PC uses top nav.
export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLang();
  const { loggedIn, dashboardHref } = useNavAuth();
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex(({ href, key }) =>
      pathname === (key === "admin" && loggedIn ? dashboardHref : href),
    ),
  );

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 shadow-[0_-4px_20px_rgba(27,58,155,0.12)] md:hidden dark:border-slate-700 dark:bg-slate-900/95"
      aria-label="মোবাইল মেনু"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex max-w-[520px] items-stretch px-2 py-1.5">
        {NAV_ITEMS.map(({ href, key, icon: Icon }, i) => {
          const active = i === activeIndex;
          const isStatus = key === "status";
          const showDashboard = key === "admin" && loggedIn;
          const itemHref = showDashboard ? dashboardHref : href;
          const ItemIcon = showDashboard ? FaTachometerAlt : Icon;
          return (
            <Link
              key={href}
              href={itemHref}
              aria-current={active ? "page" : undefined}
              onClick={
                isStatus || showDashboard
                  ? (e) => {
                      e.preventDefault();
                      void resolveDashboardHref().then((h) => router.push(h));
                    }
                  : undefined
              }
              className="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-colors active:bg-slate-100 dark:active:bg-slate-800"
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  showDashboard
                    ? "bg-[#009444] text-white"
                    : active
                      ? "bg-[#1b3a9b] text-white"
                      : "text-slate-500 dark:text-slate-400",
                )}
              >
                <ItemIcon className="h-[22px] w-[22px]" aria-hidden />
              </span>
              <span
                className={cn(
                  "text-[11px] leading-tight font-bold whitespace-nowrap",
                  showDashboard
                    ? "text-[#009444]"
                    : active
                      ? "text-[#1b3a9b] dark:text-[#9db1e8]"
                      : "text-slate-500 dark:text-slate-400",
                )}
              >
                {showDashboard ? t(STR.nav.dashboard) : t(STR.nav[key])}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
