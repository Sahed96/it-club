import type { Metadata } from "next";
import Link from "next/link";
import { FaFileSignature, FaHome, FaPhoneAlt } from "react-icons/fa";

// 404 — shown for any wrong/old address. Static export turns this into
// out/404.html; Cloudflare serves it when wrangler assets use
// "not_found_handling": "404-page".
// Animation is pure inline SVG + CSS (Lottie-style, no file to load):
// a little robot head forms the "0" in 404 — antenna bobbing, eyes
// blinking, magnifier scanning, question bubble popping. Transform /
// opacity only, so it stays light and never hurts the refresh rate.
export const metadata: Metadata = {
  title: "পেজটি পাওয়া যায়নি (404) — Inventive Technology (IT) Club",
  description:
    "আপনি যে পেজটি খুঁজছেন সেটি পাওয়া যাচ্ছে না। হোমপেজে ফিরে যান অথবা সদস্যপদ আবেদন করুন।",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="nf-wrap">
      <section className="nf-card" aria-labelledby="nf-title">
        <div className="nf-scene" aria-hidden="true">
          <span className="nf-digit">4</span>

          <svg
            className="nf-robot"
            viewBox="0 0 220 220"
            role="presentation"
            focusable="false"
          >
            <defs>
              <linearGradient id="nf-navy" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2448b8" />
                <stop offset="0.55" stopColor="#1b3a9b" />
                <stop offset="1" stopColor="#122a73" />
              </linearGradient>
            </defs>

            {/* dashed orbit ring, slowly turning like the club logo */}
            <circle className="nf-ring" cx="110" cy="112" r="98" />
            <circle className="nf-dot nf-dot-yellow" cx="34" cy="52" r="6" />
            <circle className="nf-dot nf-dot-green" cx="190" cy="66" r="5" />
            <circle className="nf-dot nf-dot-sky" cx="178" cy="172" r="6" />

            <g className="nf-head">
              {/* antenna */}
              <line
                x1="110"
                y1="52"
                x2="110"
                y2="30"
                stroke="#1b3a9b"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <circle className="nf-antenna-ball" cx="110" cy="24" r="10" fill="#ffc107" />
              <circle cx="110" cy="24" r="4" fill="#1b3a9b" />

              {/* ears */}
              <rect x="34" y="104" width="14" height="34" rx="7" fill="#0072bc" />
              <rect x="172" y="104" width="14" height="34" rx="7" fill="#0072bc" />

              {/* head = the 0 in 404 */}
              <circle cx="110" cy="118" r="66" fill="url(#nf-navy)" />
              <circle
                cx="110"
                cy="118"
                r="56"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.22"
                strokeWidth="3"
              />
              {/* face screen */}
              <rect x="68" y="88" width="84" height="60" rx="24" fill="#eaf2ff" />
              {/* blinking eyes */}
              <g className="nf-eyes">
                <circle cx="92" cy="112" r="8" fill="#1b3a9b" />
                <circle cx="128" cy="112" r="8" fill="#1b3a9b" />
                <circle cx="95" cy="109" r="2.6" fill="#ffffff" />
                <circle cx="131" cy="109" r="2.6" fill="#ffffff" />
              </g>
              {/* small worried mouth */}
              <path
                d="M 98 136 Q 110 128 122 136"
                fill="none"
                stroke="#1b3a9b"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* cheeks */}
              <circle cx="80" cy="130" r="6" fill="#ffc107" opacity="0.65" />
              <circle cx="140" cy="130" r="6" fill="#ffc107" opacity="0.65" />
            </g>

            {/* magnifier scanning for the lost page */}
            <g className="nf-magnifier">
              <circle
                cx="164"
                cy="150"
                r="26"
                fill="rgba(0,114,188,0.12)"
                stroke="#0072bc"
                strokeWidth="8"
              />
              <line
                x1="183"
                y1="169"
                x2="204"
                y2="190"
                stroke="#1b3a9b"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path
                d="M 152 140 Q 164 130 176 140"
                fill="none"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.8"
              />
            </g>

            {/* question bubble */}
            <g className="nf-question">
              <circle cx="176" cy="40" r="19" fill="#ffc107" />
              <text
                x="176"
                y="49"
                textAnchor="middle"
                fontSize="26"
                fontWeight="800"
                fill="#1b3a9b"
              >
                ?
              </text>
            </g>
          </svg>

          <span className="nf-digit nf-digit-last">4</span>
        </div>

        <p className="nf-code">ত্রুটি ৪০৪ · Error 404</p>
        <h1 id="nf-title" className="nf-title">
          ওহো! পেজটি খুঁজে পাওয়া যাচ্ছে না
        </h1>
        <p className="nf-text">
          আপনি যে পেজটি খুঁজছেন সেটি হয়তো সরিয়ে ফেলা হয়েছে, অথবা
          ঠিকানাটি ভুল লেখা হয়েছে। চিন্তা নেই — নিচের বাটনে ক্লিক করে
          হোমপেজে ফিরে যান।
        </p>

        <div className="nf-actions">
          <Link href="/" className="nf-btn nf-btn-home">
            <FaHome aria-hidden="true" />
            হোমপেজে ফিরে যান
          </Link>
          <Link href="/apply" className="nf-btn nf-btn-apply">
            <FaFileSignature aria-hidden="true" />
            সদস্যপদ আবেদন করুন
          </Link>
        </div>

        <p className="nf-help">
          তবুও সমস্যা হলে কল করুন:{" "}
          <a href="tel:+8801905353560">
            <FaPhoneAlt aria-hidden="true" /> ০১৯০৫-৩৫৩৫৬০
          </a>{" "}
          (Director, IT)
        </p>
      </section>
    </main>
  );
}
