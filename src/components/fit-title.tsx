"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Banner headline: one line on PC, sized to fill the space between the
// two logos exactly (like the paper form / HTML draft) on any screen
// and any font. On phones it falls back to the CSS size and wraps.
export default function FitTitle({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !el.parentElement) return;
    const parent = el.parentElement;
    const fit = () => {
      const available = parent.clientWidth;
      if (available < 560) {
        el.style.fontSize = "";
        return;
      }
      el.style.fontSize = "100px";
      const natural = el.scrollWidth;
      if (!natural) return;
      const size = Math.min(64, Math.max(18, (100 * available) / natural));
      el.style.fontSize = `${size}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  return (
    <h1 ref={ref} className="site-title">
      {children}
    </h1>
  );
}
