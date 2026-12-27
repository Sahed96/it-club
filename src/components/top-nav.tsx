"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, Home, SearchCheck, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { STR, useLang } from "@/lib/i18n";
import { dashboardHref } from "@/lib/store";
import LanguageToggle from "@/components/language-toggle";
import ThemeToggle from "@/components/theme-toggle";

export const NAV_ITEMS = [
  { href: "/", key: "home", icon: Home },
  { href: "/apply", key: "apply", icon: FileText },
  { href: "/status", key: "status", icon: SearchCheck },
  { href: "/admin", key: "admin", icon: ShieldCheck },
] as const;

// Top navigation — PC/tablet only (mobile uses the bottom bar).
export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLang();
  return (
    <nav className="topnav hidden md:flex" aria-label="প্রধান মেনু">
      <span className="brand">{t(STR.nav.brand)}</span>
      {NAV_ITEMS.map(({ href, key, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          // Dashboard routing: a logged-in admin goes straight to the
          // admin dashboard, everyone else to the applicant dashboard.
          onClick={
            key === "status"
              ? (e) => {
                  e.preventDefault();
                  router.push(dashboardHref());
                }
              : undefined
          }
          className={cn("nav-link", pathname === href && "active")}
        >
          <span className="inline-flex items-center gap-1.5">
            <Icon className="h-4 w-4" strokeWidth={2.2} aria-hidden />
            {t(STR.nav[key])}
          </span>
        </Link>
      ))}
      <span className="ml-auto inline-flex items-center gap-1">
        <LanguageToggle />
        <ThemeToggle />
      </span>
    </nav>
  );
}
