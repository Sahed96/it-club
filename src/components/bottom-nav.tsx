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
      className="mobile-bottom-nav"
      aria-label="মোবাইল মেনু"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mobile-bottom-nav-inner">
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
              className="mobile-bottom-nav-tab"
            >
              <span
                className={cn(
                  "mobile-bottom-nav-icon",
                  active ? "is-active" : "is-idle",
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
                  "mobile-bottom-nav-label",
                  active ? "is-active-label" : "is-idle",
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
            className="mobile-bottom-nav-tab"
          >
            <span
              className={cn(
                "mobile-bottom-nav-icon",
                dashboardActive ? "is-dashboard-active" : "is-dashboard",
              )}
            >
              <FaTachometerAlt className="h-[22px] w-[22px]" aria-hidden />
            </span>
            <span className="mobile-bottom-nav-label is-dashboard-label">
              {t(STR.nav.dashboard)}
            </span>
          </Link>
      </div>
    </nav>
  );
}
