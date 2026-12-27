"use client";

import type { Application } from "@/lib/store";
import { STR, useLang } from "@/lib/i18n";

// Digital member card — solid navy with yellow accents (no gradient).
export default function DigitalCard({ app }: { app: Application }) {
  const { lang, t, num } = useLang();
  return (
    <div className="mx-auto max-w-[520px] rounded-2xl bg-[#1b3a9b] p-5 text-white shadow-md">
      <h3 className="text-xl font-bold text-[#ffc107]">
        INVENTIVE TECHNOLOGY (IT) CLUB
      </h3>
      <p className="text-sm font-semibold text-white/85">
        সিট-ফাউন্ডেশন কর্তৃক পরিচালিত — ডিজিটাল সদস্য কার্ড
      </p>
      <div className="mt-3 space-y-1.5 border-t border-white/25 pt-3 text-[15px]">
        <div className="flex justify-between gap-3">
          <span className="text-white/75">{lang === "bn" ? "নাম" : "Name"}</span>
          <span className="font-bold">{app.name}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-white/75">{t(STR.status.memberNoLabel)}</span>
          <span className="num-latin font-bold text-[#ffc107]">{app.memberNo}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-white/75">{t(STR.status.idLabel)}</span>
          <span className="num-latin font-bold">{app.id}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-white/75">{t(STR.status.subjectLabel)}</span>
          <span className="font-bold">{app.subject}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-white/75">{t(STR.status.mobileLabel)}</span>
          <span className="font-bold">{num(app.mobile)}</span>
        </div>
      </div>
    </div>
  );
}
