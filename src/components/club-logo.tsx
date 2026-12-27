import { useId } from "react";

// Inventive Technology (IT) Club logo — navy disc, white "I", yellow "T"
// with a yellow orbit arc. Same artwork as src/app/icon.svg (favicon),
// drawn as geometric paths so it never depends on a loaded font and
// stays crisp from 16px favicon size up to large header use.
export default function ClubLogo({
  size = 48,
  className,
  title = "Inventive Technology (IT) Club",
}: {
  size?: number;
  className?: string;
  title?: string;
}) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
      style={{ flexShrink: 0, display: "block" }}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2448b8" />
          <stop offset="0.55" stopColor="#1b3a9b" />
          <stop offset="1" stopColor="#122a73" />
        </linearGradient>
        <clipPath id={`${gradientId}-disc`}>
          <circle cx="256" cy="256" r="248" />
        </clipPath>
      </defs>
      <circle cx="256" cy="256" r="248" fill={`url(#${gradientId})`} />
      <ellipse
        cx="196"
        cy="104"
        rx="210"
        ry="118"
        fill="#ffffff"
        opacity="0.07"
        clipPath={`url(#${gradientId}-disc)`}
      />
      <circle
        cx="256"
        cy="256"
        r="224"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="5"
      />
      <path
        d="M 332.6 45.5 A 224 224 0 0 1 466.5 332.6"
        fill="none"
        stroke="#ffc107"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <circle cx="332.6" cy="45.5" r="17" fill="#ffc107" />
      <circle cx="332.6" cy="45.5" r="7" fill="#1b3a9b" />
      {/* I */}
      <path fill="#ffffff" d="M124 160h88v40h-24v112h24v40h-88v-40h24V200h-24z" />
      {/* T */}
      <path fill="#ffc107" d="M240 160h148v40h-54v152h-40V200h-54z" />
    </svg>
  );
}
