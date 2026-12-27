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

// Logged-in state for the navs: লগইন always stays; when logged in an
// extra light-green ড্যাশবোর্ড item is added (admin → /admin, applicant → /status).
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
      {NAV_ITEMS.map(({ href, key, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={
            key === "status"
              ? (e) => {
                  e.preventDefault();
                  void resolveDashboardHref().then((h) => router.push(h));
                }
              : undefined
          }
          className={cn(
            "nav-link",
            pathname === href && !(loggedIn && href === dashboardHref) && "active",
          )}
        >
          <span className="inline-flex items-center gap-1.5">
            <Icon className="h-4 w-4" aria-hidden />
            {t(STR.nav[key])}
          </span>
        </Link>
      ))}
      {loggedIn && (
        <Link
          href={dashboardHref}
          onClick={(e) => {
            e.preventDefault();
            void resolveDashboardHref().then((h) => router.push(h));
          }}
          className={cn("nav-link nav-dashboard", pathname === dashboardHref && "active")}
        >
          <span className="inline-flex items-center gap-1.5">
            <FaTachometerAlt className="h-4 w-4" aria-hidden />
            {t(STR.nav.dashboard)}
          </span>
        </Link>
      )}
    </nav>
  );
}
