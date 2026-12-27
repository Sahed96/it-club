"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useLang } from "@/lib/i18n";

// Very light count-up (used for the total fee). Shows the final value
// immediately when reduced motion is preferred.
export default function CountUp({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const { num } = useLang();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = num(value.toLocaleString("en-IN"));
      return;
    }
    const obj = { v: 0 };
    const tween = gsap.to(obj, {
      v: value,
      duration: 1.1,
      ease: "power2.out",
      onUpdate: () => {
        if (ref.current)
          ref.current.textContent = num(Math.round(obj.v).toLocaleString("en-IN"));
      },
    });
    return () => {
      tween.kill();
    };
  }, [value, num]);

  return (
    <span ref={ref} className={className}>
      {num(value.toLocaleString("en-IN"))}
    </span>
  );
}
