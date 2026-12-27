// Shared input validation for every form on the site (apply, login,
// registration, status lookup, admin manual entry, member edit).
// Sanitizers run on every keystroke/paste so wrong characters never
// enter the field at all; validators run on submit/next-step.
// Bengali digits are converted to Latin digits while typing, so
// ০১৭... becomes 017... and counts toward the same limit.

const bnToEn = (s: string): string =>
  (s || "").replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d).toString());

export const digitsOnly = (s: string): string => bnToEn(s).replace(/\D/g, "");

/** Mobile: digits only, max 11. A pasted +8801... drops the country code. */
export function sanitizeMobile(value: string): string {
  let d = digitsOnly(value);
  if (d.length > 11 && d.startsWith("880")) d = d.slice(3);
  else if (d.length > 11 && d.startsWith("88")) d = d.slice(2);
  return d.slice(0, 11);
}

export const isValidMobile = (value: string): boolean =>
  /^01[3-9]\d{8}$/.test(digitsOnly(value));

/** NID / birth certificate: digits only, max 17 (10, 13 or 17 valid). */
export const sanitizeNid = (value: string): string =>
  digitsOnly(value).slice(0, 17);

export const isValidNid = (value: string): boolean =>
  [10, 13, 17].includes(digitsOnly(value).length);

/** bKash/Nagad TrxID: English letters + digits, uppercase, max 15. */
export const sanitizeTrxId = (value: string): string =>
  bnToEn(value)
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, 15);

export const isValidTrxId = (value: string): boolean =>
  /^[A-Z0-9]{8,15}$/.test(sanitizeTrxId(value));

/** Email: no spaces while typing, max 254 characters. */
export const sanitizeEmail = (value: string): string =>
  value.replace(/\s/g, "").slice(0, 254);

export const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** Person name: letters (Bengali/English), spaces, dot, hyphen, apostrophe. */
export const sanitizeName = (value: string): string =>
  value.replace(/[^\p{L}\p{M}\u200c\u200d .'-]/gu, "").replace(/\s{2,}/g, " ").slice(0, 80);

export const isValidName = (value: string): boolean =>
  value.trim().length >= 3;

/** Free text (address, school, subject): trimmed length cap only. */
export const sanitizeText = (value: string, max = 200): string =>
  value.slice(0, max);

/** Application ID lookup: letters, digits and hyphen, uppercase. */
export const sanitizeAppId = (value: string): string =>
  bnToEn(value)
    .replace(/[^A-Za-z0-9-]/g, "")
    .toUpperCase()
    .slice(0, 20);

export const isValidAppId = (value: string): boolean =>
  // Online ITC-2026-1234, manual ITC-2026-M-XXXX and demo ITC-2026-DEMO1
  // IDs all exist in the database, so lookup must accept every form.
  /^ITC-\d{4}-(\d{4}|M-[A-Z0-9]+|DEMO\d+)$/.test(sanitizeAppId(value));

export type PasswordCheck = {
  key: "length" | "upper" | "lower" | "number" | "symbol";
  label: string;
  ok: boolean;
};

export type PasswordStrength = {
  /** 0 (empty) to 5 (all points met). */
  score: number;
  /** Bengali label: খুব দুর্বল / দুর্বল / মাঝারি / শক্তিশালী / খুব শক্তিশালী */
  label: string;
  checks: PasswordCheck[];
  /** Minimum bar for registration: 8+ chars with letters and a number. */
  acceptable: boolean;
};

export function passwordStrength(password: string): PasswordStrength {
  const checks: PasswordCheck[] = [
    { key: "length", label: "কমপক্ষে ৮ অক্ষর", ok: password.length >= 8 },
    { key: "upper", label: "একটি বড় হাতের অক্ষর (A-Z)", ok: /[A-Z]/.test(password) },
    { key: "lower", label: "একটি ছোট হাতের অক্ষর (a-z)", ok: /[a-z]/.test(password) },
    { key: "number", label: "একটি সংখ্যা (0-9)", ok: /\d/.test(password) },
    { key: "symbol", label: "একটি চিহ্ন (!@#$ ইত্যাদি)", ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const label =
    password.length === 0
      ? ""
      : score <= 1
        ? "খুব দুর্বল"
        : score === 2
          ? "দুর্বল"
          : score === 3
            ? "মাঝারি"
            : score === 4
              ? "শক্তিশালী"
              : "খুব শক্তিশালী";
  const acceptable =
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password);
  return { score, label, checks, acceptable };
}
