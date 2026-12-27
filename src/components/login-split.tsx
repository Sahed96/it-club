"use client";

import type { ReactNode } from "react";
import type { IconType } from "react-icons";

export type AuthArtVariant = "login" | "register" | "search";

// Shared split card (Helpline-style). Each context gets its OWN light
// inline-SVG animation — no Lottie/external file to load:
//   login    → padlock with a turning golden key
//   register → new member card being created, plus badge
//   search   → magnifying glass scanning a document
// Sized small on mobile, large on desktop via globals.css
// (.auth-art), and paused for prefers-reduced-motion.
function AuthArt({ variant }: { variant: AuthArtVariant }) {
  if (variant === "register") {
    return (
      <svg viewBox="0 0 240 240" className="auth-art-svg" aria-hidden focusable="false">
        <defs>
          <linearGradient id="regAvatar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1b3a9b" />
            <stop offset="1" stopColor="#0072bc" />
          </linearGradient>
        </defs>
        <circle className="art-ring" cx="120" cy="118" r="102" />
        <circle className="art-dot art-dot-yellow" cx="38" cy="52" r="8" />
        <circle className="art-dot art-dot-green" cx="204" cy="66" r="6" />
        <circle className="art-dot art-dot-sky" cx="48" cy="192" r="5" />
        <g className="reg-card">
          <rect x="48" y="62" width="144" height="118" rx="20" className="art-card-bg" />
          <rect x="48" y="62" width="144" height="34" rx="20" className="reg-card-head" />
          <rect x="48" y="82" width="144" height="14" className="reg-card-head" />
          <circle cx="82" cy="128" r="19" fill="url(#regAvatar)" />
          <circle cx="82" cy="122" r="7" fill="#fff" />
          <path d="M68 142c3-8 25-8 28 0" fill="#fff" />
          <rect className="reg-line reg-line-1" x="112" y="114" width="58" height="11" rx="5.5" />
          <rect className="reg-line reg-line-2" x="112" y="134" width="42" height="11" rx="5.5" />
          <rect x="66" y="156" width="62" height="15" rx="7.5" className="reg-chip" />
          <text x="97" y="167.5" textAnchor="middle" className="reg-chip-text">ITC-M</text>
        </g>
        <g className="reg-plus">
          <circle cx="186" cy="172" r="25" className="reg-plus-bg" />
          <path d="M186 160v24M174 172h24" className="reg-plus-mark" />
        </g>
        <path className="art-spark art-spark-a" d="M196 34l3.5 9 9 3.5-9 3.5-3.5 9-3.5-9-9-3.5 9-3.5z" />
        <path className="art-spark art-spark-b" d="M34 128l2.6 6.8 6.8 2.6-6.8 2.6-2.6 6.8-2.6-6.8-6.8-2.6 6.8-2.6z" />
      </svg>
    );
  }

  if (variant === "search") {
    return (
      <svg viewBox="0 0 240 240" className="auth-art-svg" aria-hidden focusable="false">
        <circle className="art-ring" cx="120" cy="118" r="102" />
        <circle className="art-dot art-dot-yellow" cx="40" cy="48" r="8" />
        <circle className="art-dot art-dot-green" cx="202" cy="188" r="6" />
        <circle className="art-dot art-dot-sky" cx="52" cy="198" r="5" />
        <g className="search-doc">
          <rect x="58" y="44" width="116" height="152" rx="16" className="art-card-bg" />
          <rect x="78" y="66" width="62" height="12" rx="6" className="search-line search-line-head" />
          <rect x="78" y="94" width="76" height="10" rx="5" className="search-line" />
          <rect x="78" y="116" width="76" height="10" rx="5" className="search-line" />
          <rect x="78" y="138" width="52" height="10" rx="5" className="search-line search-line-found" />
          <rect x="78" y="160" width="66" height="10" rx="5" className="search-line" />
        </g>
        <g className="search-glass">
          <circle cx="142" cy="128" r="42" className="search-lens" />
          <circle cx="142" cy="128" r="42" className="search-rim" />
          <path className="search-check" d="M126 129l11 11 22-24" />
          <line x1="173" y1="159" x2="204" y2="190" className="search-handle" />
        </g>
        <path className="art-spark art-spark-a" d="M198 40l3.5 9 9 3.5-9 3.5-3.5 9-3.5-9-9-3.5 9-3.5z" />
      </svg>
    );
  }

  // login (default)
  return (
    <svg viewBox="0 0 240 240" className="auth-art-svg" aria-hidden focusable="false">
      <defs>
        <linearGradient id="loginLock" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b3a9b" />
          <stop offset="1" stopColor="#0072bc" />
        </linearGradient>
      </defs>
      <circle className="art-ring" cx="120" cy="118" r="102" />
      <circle className="art-dot art-dot-yellow" cx="40" cy="54" r="8" />
      <circle className="art-dot art-dot-green" cx="204" cy="58" r="6" />
      <circle className="art-dot art-dot-sky" cx="46" cy="190" r="5" />
      <g className="login-lock">
        <path className="login-shackle" d="M88 104V82a32 32 0 0 1 64 0v22" />
        <rect x="66" y="100" width="108" height="88" rx="20" fill="url(#loginLock)" />
        <circle cx="120" cy="134" r="13" className="login-keyhole" />
        <path d="M113 142h14l4 24h-22z" className="login-keyhole" />
      </g>
      <g className="login-key">
        <circle cx="176" cy="176" r="17" className="login-key-bow" />
        <line x1="164" y1="164" x2="132" y2="132" className="login-key-shaft" />
        <line x1="146" y1="146" x2="158" y2="140" className="login-key-tooth" />
        <line x1="137" y1="137" x2="149" y2="131" className="login-key-tooth" />
      </g>
      <g className="login-check">
        <circle cx="66" cy="188" r="21" className="login-check-bg" />
        <path d="M55 188l8 8 15-17" className="login-check-mark" />
      </g>
      <path className="art-spark art-spark-a" d="M196 100l3 7.6 7.6 3-7.6 3-3 7.6-3-7.6-7.6-3 7.6-3z" />
      <path className="art-spark art-spark-b" d="M36 118l2.6 6.8 6.8 2.6-6.8 2.6-2.6 6.8-2.6-6.8-6.8-2.6 6.8-2.6z" />
    </svg>
  );
}

export default function LoginSplit({
  variant = "login",
  artLabel,
  caption,
  title,
  children,
  pills,
  footer,
}: {
  /** Which animation to show: login key/lock, register member card, search magnifier. */
  variant?: AuthArtVariant;
  /** Legacy prop, ignored — animations are inline SVG now. */
  artSrc?: string;
  artLabel: string;
  caption: string;
  title: ReactNode;
  children: ReactNode;
  pills: { icon: IconType; text: string }[];
  footer?: ReactNode;
}) {
  return (
    <div className="login-split">
      <div className={`login-art login-art--${variant}`}>
        <div className="auth-art" role="img" aria-label={artLabel}>
          <AuthArt variant={variant} />
        </div>
        <p className="login-art-caption">{caption}</p>
      </div>
      <div className="login-form">
        <h2>{title}</h2>
        <div className="mt-5">{children}</div>
        {pills.length > 0 ? (
          <div className="login-pills">
            {pills.map((p) => (
              <span key={p.text} className="login-pill">
                <p.icon className="h-4 w-4" aria-hidden />
                {p.text}
              </span>
            ))}
          </div>
        ) : null}
        {footer ? (
          <div className="mt-5 border-t border-slate-200 pt-4 text-center text-[15px] font-semibold text-neutral-600 dark:border-slate-700 dark:text-neutral-300">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
