"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaFileAlt as FileText, FaHome as Home, FaSearch as SearchCheck, FaSignInAlt as LogIn, FaTachometerAlt } from "react-icons/fa";
import { cn } from "@/lib/utils";
import { STR, useLang } from "@/lib/i18n";
import { getCurrentUser, resolveDashboardHref } from "@/lib/store";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

export const NAV_ITEMS = [
  { href: "/", key: "home", icon: Home },
  { href: "/apply", key: "apply", icon: FileText },
  { href: "/status", key: "status", icon: SearchCheck },
  { href: "/admin", key: "admin", icon: LogIn },
] as const;

// Logged-in state for the navs: last item becomes a green ড্যাশবোর্ড
// button (admin → /admin, applicant → /status); logged out it stays লগইন.
export function useNavAuth() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [dashboardHref, setDashboardHref] = useState("/status");

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let alive = true;
    const apply = (user: unknown) => {
      if (!alive) return;
      setLoggedIn(Boolean(user));
      if (user) {
        void resolveDashboardHref().then((href) => {
          if (alive) setDashboardHref(href);
        });
      }
    };
    getCurrentUser()
      .then(apply)
      .catch(() => apply(null));
    const { data } = getSupabase().auth.onAuthStateChange((_event, session) => {
      apply(session?.user ?? null);
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return { loggedIn, dashboardHref };
}

// Top navigation — PC/tablet only (mobile uses the bottom bar).
export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLang();
  const { loggedIn, dashboardHref } = useNavAuth();
  return (
    <nav className="topnav hidden md:flex" aria-label="প্রধান মেনু">
      {NAV_ITEMS.map(({ href, key, icon: Icon }) => {
        const isLast = key === "admin";
        const showDashboard = isLast && loggedIn;
        const itemHref = showDashboard ? dashboardHref : href;
        const ItemIcon = showDashboard ? FaTachometerAlt : Icon;
        return (
          <Link
            key={href}
            href={itemHref}
            // Dashboard routing: a logged-in admin goes straight to the
            // admin dashboard, everyone else to the applicant dashboard.
            onClick={
              key === "status" || showDashboard
                ? (e) => {
                    e.preventDefault();
                    void resolveDashboardHref().then((h) => router.push(h));
                  }
                : undefined
            }
            className={cn(
              "nav-link",
              showDashboard && "nav-dashboard",
              pathname === itemHref && "active",
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              <ItemIcon className="h-4 w-4" aria-hidden />
              {showDashboard ? t(STR.nav.dashboard) : t(STR.nav[key])}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
