"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaSignOutAlt, FaTachometerAlt } from "react-icons/fa";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, useNavAuth } from "@/components/top-nav";
import { STR, useLang } from "@/lib/i18n";
import { resolveDashboardHref, signOut } from "@/lib/store";

// Mobile bottom navigation: full-width sticky bar, equal tabs with icon
// + label, nothing squeezed. লগইন tab becomes লগআউট when logged in,
// plus a fifth light-green ড্যাশবোর্ড tab. PC uses the top navigation.
export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLang();
  const { loggedIn, dashboardHref } = useNavAuth();
  const dashboardActive = loggedIn && pathname === dashboardHref;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 shadow-[0_-4px_20px_rgba(27,58,155,0.12)] md:hidden dark:border-slate-700 dark:bg-slate-900/95"
      aria-label="মোবাইল মেনু"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex max-w-[560px] items-stretch px-2 py-1.5">
        {NAV_ITEMS.map(({ href, key, icon: Icon }) => {
          const active = pathname === href && !dashboardActive;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={
                key === "status"
                  ? (e) => {
                      e.preventDefault();
                      void resolveDashboardHref().then((h) => router.push(h));
                    }
                  : key === "admin" && loggedIn
                    ? (e) => {
                        e.preventDefault();
                        void signOut().then(() => router.push("/admin"));
                      }
                    : undefined
              }
              className="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-colors active:bg-slate-100 dark:active:bg-slate-800"
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  active ? "bg-[#1b3a9b] text-white" : "text-slate-500 dark:text-slate-400",
                )}
              >
                {key === "admin" && loggedIn ? (
                  <FaSignOutAlt className="h-[22px] w-[22px]" aria-hidden />
                ) : (
                  <Icon className="h-[22px] w-[22px]" aria-hidden />
                )}
              </span>
              <span
                className={cn(
                  "text-[11px] leading-tight font-bold whitespace-nowrap",
                  active ? "text-[#1b3a9b] dark:text-[#9db1e8]" : "text-slate-500 dark:text-slate-400",
                )}
              >
                {key === "admin" && loggedIn ? t(STR.nav.logout) : t(STR.nav[key])}
              </span>
            </Link>
          );
        })}
        <Link
            href={loggedIn ? dashboardHref : "/admin"}
            aria-current={dashboardActive ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              if (!loggedIn) {
                toast.info("আগে লগইন করুন");
                router.push("/admin");
                return;
              }
              void resolveDashboardHref().then((h) => router.push(h));
            }}
            className="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-colors active:bg-green-50"
          >
            <span
              className={cn(
                "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                dashboardActive ? "bg-[#009444] text-white" : "bg-[#e8f5e9] text-[#007a38]",
              )}
            >
              <FaTachometerAlt className="h-[22px] w-[22px]" aria-hidden />
            </span>
            <span className="text-[11px] leading-tight font-bold whitespace-nowrap text-[#007a38]">
              {t(STR.nav.dashboard)}
            </span>
          </Link>
      </div>
    </nav>
  );
}
