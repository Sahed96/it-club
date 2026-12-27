"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLang } from "@/lib/i18n";

// Sun / moon theme toggle. Rendered only after mount to avoid a
// hydration mismatch (the stored theme is read on the client).
export default function ThemeToggle({
  compact = false,
  pill = false,
}: {
  compact?: boolean;
  pill?: boolean;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLang();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? t({ bn: "লাইট মোড", en: "Light mode" }) : t({ bn: "ডার্ক মোড", en: "Dark mode" })}
      title={dark ? t({ bn: "লাইট মোড", en: "Light mode" }) : t({ bn: "ডার্ক মোড", en: "Dark mode" })}
      className={
        pill
          ? "flex h-10 w-10 flex-col items-center justify-center gap-0 rounded-full text-[10px] font-bold leading-none text-[#1b3a9b] hover:bg-slate-100 dark:text-[#9db1e8] dark:hover:bg-slate-800"
          : compact
            ? "flex flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-bold leading-tight text-white"
            : "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold text-white hover:bg-white/15"
      }
    >
      {dark ? (
        <Sun className={pill ? "h-5 w-5" : compact ? "h-5 w-5" : "h-4 w-4"} strokeWidth={2.2} aria-hidden />
      ) : (
        <Moon className={pill ? "h-5 w-5" : compact ? "h-5 w-5" : "h-4 w-4"} strokeWidth={2.2} aria-hidden />
      )}
      {pill ? (
        <span>{dark ? "Day" : "Night"}</span>
      ) : compact ? (
        <span>{dark ? "লাইট" : "ডার্ক"}</span>
      ) : (
        <span>{dark ? t({ bn: "লাইট মোড", en: "Light mode" }) : t({ bn: "ডার্ক মোড", en: "Dark mode" })}</span>
      )}
    </button>
  );
}
