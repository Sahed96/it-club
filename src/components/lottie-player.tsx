"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { LottieProps } from "lottie-react";

// lottie-react needs window, so it is loaded client-side only.
// (lottie-react v3 has no default export — use the named Lottie export,
// and the animation is passed with `src`, not `animationData`.)
const Lottie = dynamic<LottieProps>(() => import("lottie-react").then((m) => m.Lottie), { ssr: false });

interface LottiePlayerProps {
  src: string;
  className?: string;
  loop?: boolean;
  label: string;
}

// Small, light Lottie. Fetches the JSON from /public/lottie. Does not
// autoplay when the user prefers reduced motion (shows the first frame).
export default function LottiePlayer({
  src,
  className,
  loop = true,
  label,
}: LottiePlayerProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    let alive = true;
    fetch(src)
      .then((r) => r.json())
      .then((json) => {
        if (alive) setData(json);
      })
      .catch(() => {
        /* animation is decorative; the page works without it */
      });
    return () => {
      alive = false;
    };
  }, [src]);

  if (!data) return null;
  return (
    <div className={className} role="img" aria-label={label}>
      <Lottie
        src={data}
        loop={loop && !reduced}
        autoplay={!reduced}
      />
    </div>
  );
}
