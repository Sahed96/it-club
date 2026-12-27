"use client";

import { Languages } from "lucide-react";
import { useLang } from "@/lib/i18n";

// Language toggle — switches the whole UI between Bengali and English.
// Default is Bengali; the choice is saved in localStorage.
export default function LanguageToggle({
  compact = false,
  pill = false,
}: {
  compact?: boolean;
  pill?: boolean;
}) {
  const { lang, setLang, t } = useLang();
  const next = lang === "bn" ? "en" : "bn";
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      aria-label={lang === "bn" ? "Switch to English" : "বাংলায় বদলান"}
      title={lang === "bn" ? "English" : "বাংলা"}
      className={
        pill
          ? "flex h-10 w-10 flex-col items-center justify-center gap-0 rounded-full text-[10px] font-bold leading-none text-[#1b3a9b] hover:bg-slate-100 dark:text-[#9db1e8] dark:hover:bg-slate-800"
          : compact
            ? "flex flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-bold leading-tight text-white"
            : "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold text-white hover:bg-white/15"
      }
    >
      <Languages className={pill ? "h-5 w-5" : compact ? "h-5 w-5" : "h-4 w-4"} strokeWidth={2.2} aria-hidden />
      {pill ? (
        <span>{lang === "bn" ? "EN" : "বাং"}</span>
      ) : compact ? (
        <span>{lang === "bn" ? "EN" : "বাং"}</span>
      ) : (
        <span>{t({ bn: "English", en: "বাংলা" })}</span>
      )}
    </button>
  );
}
