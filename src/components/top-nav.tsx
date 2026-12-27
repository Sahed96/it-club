"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaFileAlt as FileText, FaHome as Home, FaSearch as SearchCheck, FaSignInAlt as LogIn, FaSignOutAlt, FaTachometerAlt } from "react-icons/fa";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { STR, useLang } from "@/lib/i18n";
import { getCurrentUser, resolveDashboardHref, signOut } from "@/lib/store";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

export const NAV_ITEMS = [
  { href: "/", key: "home", icon: Home },
  { href: "/apply", key: "apply", icon: FileText },
  { href: "/status", key: "status", icon: SearchCheck },
  { href: "/admin", key: "admin", icon: LogIn },
] as const;

// Logged-in state for the navs: লগইন item becomes লগআউট when logged in,
// plus an extra light-green ড্যাশবোর্ড item (admin → /admin, applicant → /status).
// TopNav and BottomNav are BOTH mounted on every page (one is CSS-hidden),
// so a per-component hook meant two auth subscriptions, two getUser
// network calls and two admin RPCs per page and per auth event. Share
// one module-level store with a single subscription instead.
type NavAuthState = { loggedIn: boolean; dashboardHref: string };
let navAuthState: NavAuthState = { loggedIn: false, dashboardHref: "/status" };
const navAuthListeners = new Set<(s: NavAuthState) => void>();
let navAuthStarted = false;

function startNavAuth() {
  if (navAuthStarted || !isSupabaseConfigured) return;
  navAuthStarted = true;
  const apply = (user: unknown) => {
    navAuthState = { ...navAuthState, loggedIn: Boolean(user) };
    navAuthListeners.forEach((fn) => fn(navAuthState));
    if (user) {
      // Defer: calling Supabase inside onAuthStateChange can deadlock
      // on the auth lock now that one client is shared.
      setTimeout(() => {
        void resolveDashboardHref().then((href) => {
          navAuthState = { ...navAuthState, dashboardHref: href };
          navAuthListeners.forEach((fn) => fn(navAuthState));
        });
      }, 0);
    }
  };
  getCurrentUser()
    .then(apply)
    .catch(() => apply(null));
  getSupabase().auth.onAuthStateChange((_event, session) => {
    apply(session?.user ?? null);
  });
}

export function useNavAuth() {
  const [state, setState] = useState<NavAuthState>(navAuthState);
  useEffect(() => {
    startNavAuth();
    setState(navAuthState);
    navAuthListeners.add(setState);
    return () => {
      navAuthListeners.delete(setState);
    };
  }, []);
  return state;
}

// Top navigation — PC/tablet only (mobile uses the bottom bar).
export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLang();
  const { loggedIn, dashboardHref } = useNavAuth();
  return (
    <nav className="topnav" aria-label="প্রধান মেনু">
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
              : key === "admin" && loggedIn
                ? (e) => {
                    e.preventDefault();
                    void signOut().then(() => router.push("/admin"));
                  }
                : undefined
          }
          className={cn(
            "nav-link",
            pathname === href && !(loggedIn && href === dashboardHref) && "active",
          )}
        >
          <span className="nav-link-inner">
            {key === "admin" && loggedIn ? (
              <FaSignOutAlt className="nav-link-icon" aria-hidden />
            ) : (
              <Icon className="nav-link-icon" aria-hidden />
            )}
            <span className="nav-link-label">{key === "admin" && loggedIn ? t(STR.nav.logout) : t(STR.nav[key])}</span>
          </span>
        </Link>
      ))}
      <Link
          href={loggedIn ? dashboardHref : "/admin"}
          onClick={(e) => {
            e.preventDefault();
            if (!loggedIn) {
              toast.info("আগে লগইন করুন");
              router.push("/admin");
              return;
            }
            void resolveDashboardHref().then((h) => router.push(h));
          }}
          className={cn("nav-link nav-dashboard", pathname === dashboardHref && "active")}
        >
          <span className="nav-link-inner">
            <FaTachometerAlt className="nav-link-icon" aria-hidden />
            <span className="nav-link-label">{t(STR.nav.dashboard)}</span>
          </span>
        </Link>
    </nav>
  );
}
