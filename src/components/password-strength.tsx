"use client";

import { FaCheck as Check, FaTimes as X } from "react-icons/fa";
import { passwordStrength } from "@/lib/validation";

// Strength meter + point-by-point checklist under the registration
// password field. Bars fill red -> amber -> green as points are met;
// each point ticks green the moment it is satisfied.
export default function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const { score, label, checks } = passwordStrength(password);
  const barClass =
    score <= 2 ? "pw-bar--weak" : score === 3 ? "pw-bar--mid" : "pw-bar--strong";
  return (
    <div className="pw-strength" aria-live="polite">
      <div className="pw-bars" role="img" aria-label={`পাসওয়ার্ডের শক্তি: ${label}`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={i <= score ? `pw-bar ${barClass}` : "pw-bar"} />
        ))}
      </div>
      <p className="pw-label">
        পাসওয়ার্ডের শক্তি: <strong className={barClass}>{label}</strong>
      </p>
      <ul className="pw-checks">
        {checks.map((c) => (
          <li key={c.key} className={c.ok ? "pw-check ok" : "pw-check"}>
            {c.ok ? <Check aria-hidden /> : <X aria-hidden />}
            <span>{c.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
