"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import LottiePlayer from "@/components/lottie-player";

// Shared login card (Helpline-style split card): a wide white card with
// an illustration panel on the left and the form on the right. On phones
// it stacks (art on top, form below). The art is a light Lottie
// (ssr:false, respects reduced motion); the page works without it.
// Google sign-in stays a small secondary button below the form — it is
// never the primary action (see GoogleButton).
export default function LoginSplit({
  artSrc,
  artLabel,
  caption,
  title,
  children,
  pills,
  footer,
}: {
  artSrc: string;
  artLabel: string;
  caption: string;
  title: ReactNode;
  children: ReactNode;
  pills: { icon: LucideIcon; text: string }[];
  footer?: ReactNode;
}) {
  return (
    <div className="login-split">
      <div className="login-art">
        <div className="flex h-24 w-24 items-center justify-center md:h-56 md:w-56">
          <LottiePlayer
            src={artSrc}
            label={artLabel}
            className="h-24 w-24 md:h-56 md:w-56"
          />
        </div>
        <p className="login-art-caption">{caption}</p>
      </div>
      <div className="login-form">
        <h2>{title}</h2>
        <div className="mt-5">{children}</div>
        <div className="login-pills">
          {pills.map((p) => (
            <span key={p.text} className="login-pill">
              <p.icon className="h-4 w-4" aria-hidden />
              {p.text}
            </span>
          ))}
        </div>
        {footer ? (
          <div className="mt-5 border-t border-slate-200 pt-4 text-center text-[15px] font-semibold text-neutral-600 dark:border-slate-700 dark:text-neutral-300">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
