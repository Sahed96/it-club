"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";

// Very light scroll reveal: fade + small slide-up, once, when the section
// enters the viewport. No ScrollTrigger, no scroll hijacking. Respects
// prefers-reduced-motion (content just appears).
export default function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Content already on screen stays visible — never blank the first
    // paint waiting for an animation.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return;
    gsap.set(el, { opacity: 0, y: 14 });
    // Safety: whatever happens, content becomes visible.
    const safety = window.setTimeout(() => {
      gsap.set(el, { opacity: 1, y: 0 });
    }, 1600);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(el, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              delay,
              ease: "power2.out",
            });
            io.disconnect();
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(el);
    return () => {
      window.clearTimeout(safety);
      io.disconnect();
    };
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
