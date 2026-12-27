"use client";

import { FaMoneyBillWave } from "react-icons/fa";

// Money icon shown beside every taka amount on the site (Sahed's rule:
// wherever "টাকা" is written, a money icon goes with it). Green bill,
// sized in em so it scales with the surrounding text and sits on the
// same line as the amount.
export function MoneyIcon({ className = "" }: { className?: string }) {
  return <FaMoneyBillWave className={`money-icon ${className}`.trim()} aria-hidden />;
}

// Renders a plain string, inserting a money icon before every amount
// written with টাকা / BDT (e.g. "১,৩০০ টাকা", "100 BDT"). Text without
// an amount renders unchanged, so it is safe for any sentence.
const AMOUNT_RE = /([০-৯0-9][০-৯0-9,]*\s*(?:টাকা|BDT))/g;

export default function MoneyText({ text }: { text: string }) {
  const parts = text.split(AMOUNT_RE);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="money-amount">
            <MoneyIcon />
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
