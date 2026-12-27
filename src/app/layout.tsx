import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import TopNav from "@/components/top-nav";
import BottomNav from "@/components/bottom-nav";
import LanguageToggle from "@/components/language-toggle";
import ThemeToggle from "@/components/theme-toggle";
import { Toaster } from "@/components/ui/sonner";
import ThemeProvider from "@/components/theme-provider";
import { LanguageProvider } from "@/lib/i18n";

// Bengali — Noto Sans Bengali, self-hosted (Bengali subset only; Latin
// text falls through to Inter below). Bengali digits ০১২৩ render in this face.
const notoSansBengali = localFont({
  src: [
    { path: "./fonts/noto-sans-bengali-400-bengali.woff2", weight: "400", style: "normal" },
    { path: "./fonts/noto-sans-bengali-600-bengali.woff2", weight: "600", style: "normal" },
    { path: "./fonts/noto-sans-bengali-700-bengali.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-bn",
  display: "swap",
});

// English / Latin — Inter variable font, self-hosted. Clean, modern, and
// excellent for UI and Latin digits (phone, TrxID, member numbers).
const inter = localFont({
  src: [{ path: "./fonts/inter-latin.woff2", weight: "400 700", style: "normal" }],
  variable: "--font-inter",
  display: "swap",
});

// Headings / brand — Poppins (Latin) + Hind Siliguri (Bengali), the same
// pairing Bogura Helpline uses for its brand font. Headings render in
// these; body text stays in Noto Sans Bengali (also the same as Helpline).
const poppins = localFont({
  src: [
    { path: "./fonts/poppins-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const hindSiliguri = localFont({
  src: [
    { path: "./fonts/hind-600-bengali.ttf", weight: "600", style: "normal" },
    { path: "./fonts/hind-700-bengali.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-hind",
  display: "swap",
});

// Banner headline — PT Sans Narrow, the exact font the HTML draft
// bundles for the foundation name. Without it the banner falls back to
// Arial Narrow and the proportions break.
const ptSansNarrow = localFont({
  src: [
    { path: "./fonts/pt-sans-narrow-400-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/pt-sans-narrow-700-latin.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-pt-narrow",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Inventive Technology (IT) Club — SIT Foundation, বগুড়া",
  description:
    "সিট-ফাউন্ডেশন কর্তৃক পরিচালিত ইনভেনটিভ টেকনোলজি (আইটি) ক্লাব — অনলাইনে সদস্যপদ আবেদন করুন, স্ট্যাটাস দেখুন।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body
        className={`${notoSansBengali.variable} ${inter.variable} ${poppins.variable} ${hindSiliguri.variable} ${ptSansNarrow.variable} antialiased`}
      >
        <ThemeProvider>
          <LanguageProvider>
            <div className="sheet">
              <SiteHeader />
              <TopNav />
              <div className="body">{children}</div>
              {/* Mobile language + theme: quiet pills above the footer,
                  not a bar under the banner. */}
              <div className="flex items-center justify-center gap-3 bg-[var(--paper)] px-4 pt-2 pb-4 md:hidden">
                <span className="flex items-center rounded-full bg-[#1b3a9b] px-2 py-0.5">
                  <LanguageToggle />
                </span>
                <span className="flex items-center rounded-full bg-[#1b3a9b] px-2 py-0.5">
                  <ThemeToggle />
                </span>
              </div>
              <SiteFooter />
            </div>
            <BottomNav />
            <Toaster richColors position="top-center" />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
