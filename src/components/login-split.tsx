"use client";

import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { FaCheck, FaIdCard, FaUser } from "react-icons/fa";

// Shared login card (Helpline-style split card). Left panel is a light
// CSS animation (floating member card + check badge) — no Lottie file
// to load, works offline, respects reduced motion via globals.css.
export default function LoginSplit({
  artLabel,
  caption,
  title,
  children,
  pills,
  footer,
}: {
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
      <div className="login-art">
        <div className="auth-art" role="img" aria-label={artLabel}>
          <span className="auth-art-ring" aria-hidden />
          <div className="auth-art-card" aria-hidden>
            <span className="auth-art-avatar"><FaUser /></span>
            <span className="auth-art-line auth-art-line-lg" />
            <span className="auth-art-line" />
            <span className="auth-art-chip"><FaIdCard /> ITC-M</span>
          </div>
          <span className="auth-art-check" aria-hidden><FaCheck /></span>
          <span className="auth-art-dot auth-art-dot-a" aria-hidden />
          <span className="auth-art-dot auth-art-dot-b" aria-hidden />
          <span className="auth-art-dot auth-art-dot-c" aria-hidden />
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
