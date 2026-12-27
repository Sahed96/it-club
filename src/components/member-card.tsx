"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FaCheck as Check, FaEye as Eye, FaSearch as FileSearch, FaTimes as X, FaEdit, FaTrashAlt, FaUndo } from "react-icons/fa";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import StatusBadge from "@/components/status-badge";
import {
  isValidEmail,
  isValidMobile,
  isValidName,
  sanitizeEmail,
  sanitizeMobile,
  sanitizeName,
  sanitizeText,
} from "@/lib/validation";
import { signedPhotoUrl, type Application } from "@/lib/store";
import {
  STR,
  genderLabel,
  payMethodLabel,
  paymentStatusLabel,
  useLang,
  type LText,
} from "@/lib/i18n";

const PHOTO_LABELS: Record<string, LText> = {
  photo: { bn: "পাসপোর্ট ছবি", en: "Passport Photo" },
  stampPhoto: { bn: "স্ট্যাম্প ছবি", en: "Stamp Photo" },
  nidPhoto: { bn: "জাতীয় পরিচয়পত্র/জন্মসনদ", en: "NID / Birth Certificate" },
  parentNidPhoto: { bn: "পিতা/মাতার জাতীয় পরিচয়পত্র", en: "Parent's NID" },
  guardianSign: { bn: "অভিভাবকের স্বাক্ষর", en: "Guardian's Signature" },
};

export default function MemberCard({
  app,
  onVerify,
  onApprove,
  onReject,
  onEdit,
  onDelete,
  onRestore,
  deletedAt,
}: {
  app: Application;
  onVerify: (id: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onEdit?: (id: string, patch: Partial<Application>) => Promise<boolean> | void;
  onDelete?: (id: string) => void;
  onRestore?: (id: string) => void;
  deletedAt?: string;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [draft, setDraft] = useState<Partial<Application>>({});
  const [editError, setEditError] = useState("");
  const editField = (label: string, key: keyof Application) => {
    const sanitize =
      key === "mobile"
        ? sanitizeMobile
        : key === "email"
          ? sanitizeEmail
          : key === "name" || key === "father" || key === "mother"
            ? sanitizeName
            : (v: string) => sanitizeText(v, key === "address" ? 300 : 120);
    return (
      <div key={key}>
        <Label>{label}</Label>
        <Input
          value={String(draft[key] ?? app[key] ?? "")}
          onChange={(e) => setDraft((d) => ({ ...d, [key]: sanitize(e.target.value) }))}
          placeholder={`${label} লিখুন`}
          type={key === "mobile" ? "tel" : key === "email" ? "email" : "text"}
          inputMode={key === "mobile" ? "tel" : key === "email" ? "email" : undefined}
          maxLength={key === "mobile" ? 11 : key === "email" ? 254 : key === "address" ? 300 : 120}
          autoComplete="off"
        />
      </div>
    );
  };
  async function saveEdit() {
    const merged = { ...app, ...draft };
    if (!isValidName(merged.name)) return setEditError("সঠিক পুরো নাম লিখুন।");
    if (!isValidMobile(merged.mobile))
      return setEditError("সঠিক ১১ অঙ্কের মোবাইল নম্বর লিখুন (01XXXXXXXXX)।");
    if (merged.email && !isValidEmail(merged.email))
      return setEditError("সঠিক ইমেইল ঠিকানা লিখুন।");
    setEditError("");
    // Close only on success — a duplicate-mobile error must not eat
    // the admin's typed corrections.
    const ok = await onEdit?.(app.id, draft);
    if (ok !== false) setEditOpen(false);
  }
  const { lang, t, num } = useLang();
  const [open, setOpen] = useState(false);
  // Photos are storage paths in the private bucket; resolve signed URLs.
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  // Stable key: app.photos is a new object after every list refresh, so
  // depending on it re-signed (and re-downloaded) every photo each time.
  // Only the thumbnail is fetched up front; the rest load when the
  // details dialog opens.
  const photoKey = Object.entries(app.photos)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}:${v}`)
    .join("|");
  useEffect(() => {
    let alive = true;
    const entries = photoKey
      .split("|")
      .filter(Boolean)
      .map((pair) => {
        const i = pair.indexOf(":");
        return [pair.slice(0, i), pair.slice(i + 1)] as const;
      })
      .filter(([key]) => key === "photo" || open);
    Promise.all(
      entries.map(async ([key, path]) => [key, await signedPhotoUrl(path)] as const),
    ).then((pairs) => {
      if (!alive) return;
      setPhotoUrls((prev) => {
        const next = { ...prev };
        for (const [key, url] of pairs) if (url) next[key] = url;
        return next;
      });
    });
    return () => {
      alive = false;
    };
  }, [photoKey, open]);
  return (
    <Card className="member-card bg-[#fffdf4]">
      <CardContent className="pt-4">
        <div className="member-head flex gap-4">
          {photoUrls.photo ? (
            <Image
              src={photoUrls.photo}
              alt={`${app.name}-এর ছবি`}
              width={84}
              height={96}
              className="member-photo h-[96px] w-[84px] shrink-0 rounded-xl border object-cover"
              unoptimized
            />
          ) : (
            <div className="member-photo-empty flex h-[96px] w-[84px] shrink-0 items-center justify-center rounded-xl border text-center text-sm font-bold">
              {t(STR.card.noPhoto)}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-lg font-bold leading-snug">
              {app.name}
            </h3>
            <p className="text-sm font-semibold text-neutral-600">
              {t(STR.card.appId)} <span className="num-latin">{app.id}</span>
            </p>
            <div className="member-badges">
              <StatusBadge status={app.status} />
              {app.memberNo && (
                <span className="member-no-badge">
                  {t(STR.card.memberNo)} <span className="num-latin">{app.memberNo}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <dl className="mt-3 space-y-1 text-[15px] leading-relaxed">
          <div>
            <dt className="font-bold text-neutral-600">{t(STR.card.mobile)} </dt>
            <dd className="font-semibold">{num(app.mobile)}</dd>
          </div>
          <div>
            <dt className="font-bold text-neutral-600">{t(STR.card.subject)} </dt>
            <dd>{app.subject}</dd>
          </div>
          <div>
            <dt className="font-bold text-neutral-600">{t(STR.card.payment)} </dt>
            <dd>
              {payMethodLabel(app.payMethod, lang)} — TrxID:{" "}
              <span className="num-latin font-bold">{app.trxId}</span> (
              {paymentStatusLabel(app.paymentStatus, t)})
            </dd>
          </div>
          <div>
            <dt className="font-bold text-neutral-600">{t(STR.card.school)} </dt>
            <dd>{app.school || "—"}</dd>
          </div>
        </dl>

        <div className="member-actions">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button variant="outline" size="sm" className="member-details-btn">
                  <Eye className="h-4 w-4" /> {t(STR.card.details)}
                </Button>
              }
            />
            <DialogContent className="modal-wide">
              <DialogHeader>
                <DialogTitle>
                  {app.name} — <span className="num-latin">{app.id}</span>
                </DialogTitle>
              </DialogHeader>
              <dl className="space-y-1.5 text-[15px]">
                <div><dt className="font-bold">{t(STR.card.father)} </dt><dd className="inline">{app.father}</dd></div>
                <div><dt className="font-bold">{t(STR.card.mother)} </dt><dd className="inline">{app.mother}</dd></div>
                <div><dt className="font-bold">{t(STR.card.gender)} </dt><dd className="inline">{genderLabel(app.gender, t)}</dd></div>
                <div><dt className="font-bold">{t(STR.card.address)} </dt><dd className="inline">{app.address}</dd></div>
                <div><dt className="font-bold">{t(STR.card.nid)} </dt><dd className="inline num-latin">{app.nid}</dd></div>
                <div><dt className="font-bold">{t(STR.card.email)} </dt><dd className="inline">{app.email}</dd></div>
                <div><dt className="font-bold">{t(STR.card.senderMobile)} </dt><dd className="inline">{num(app.senderMobile)}</dd></div>
                <div><dt className="font-bold">{t(STR.card.date)} </dt><dd className="inline">{new Date(app.createdAt).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB")}</dd></div>
              </dl>
              <div className="mt-2 flex flex-wrap gap-3">
                {Object.entries(photoUrls).map(([key, src]) =>
                  src ? (
                    <figure key={key} className="text-center">
                      <Image
                        src={src}
                        alt={t(PHOTO_LABELS[key] ?? { bn: key, en: key })}
                        width={74}
                        height={84}
                        className="h-[84px] w-[74px] rounded-md border object-cover"
                        unoptimized
                      />
                      <figcaption className="mt-1 text-xs font-semibold">
                        {t(PHOTO_LABELS[key] ?? { bn: key, en: key })}
                      </figcaption>
                    </figure>
                  ) : null,
                )}
              </div>
            </DialogContent>
          </Dialog>
          {app.status === "pending" && !deletedAt && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onVerify(app.id)}
            >
              <FileSearch className="h-4 w-4" /> {t(STR.card.verifyStart)}
            </Button>
          )}
          {app.status !== "approved" && !deletedAt && (
            <Button
              size="sm"
              className="bg-[#009444] hover:bg-[#007a38]"
              onClick={() => onApprove(app.id)}
            >
              <Check className="h-4 w-4" /> {t(STR.card.approve)}
            </Button>
          )}
          {app.status !== "rejected" && !deletedAt && (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onReject(app.id)}
            >
              <X className="h-4 w-4" /> {t(STR.card.reject)}
            </Button>
          )}
          {onEdit && !deletedAt && (
            <Button size="sm" variant="outline" onClick={() => { setDraft({}); setEditError(""); setEditOpen(true); }}>
              <FaEdit className="h-4 w-4" /> সম্পাদনা
            </Button>
          )}
          {onDelete && !deletedAt && (
            <Button size="sm" variant="outline" className="text-red-700" onClick={() => setDeleteOpen(true)}>
              <FaTrashAlt className="h-4 w-4" /> মুছুন
            </Button>
          )}
          {deletedAt && onRestore && (
            <Button size="sm" className="bg-[#009444] hover:bg-[#007a38]" onClick={() => onRestore(app.id)}>
              <FaUndo className="h-4 w-4" /> ফিরিয়ে আনুন
            </Button>
          )}
        </div>
        {deletedAt && (
          <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-800">
            মুছে ফেলা হয়েছে: {new Date(deletedAt).toLocaleDateString("bn-BD")} — ৩০ দিনের মধ্যে ফিরিয়ে আনা যাবে।
          </p>
        )}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="modal-wide">
            <DialogHeader><DialogTitle>তথ্য সম্পাদনা — {app.name}</DialogTitle></DialogHeader>
            <div className="form-pair-grid grid gap-6 sm:grid-cols-2">
              {editField("নাম", "name")}
              {editField("মোবাইল", "mobile")}
              {editField("ইমেইল", "email")}
              {editField("বিষয়", "subject")}
              {editField("প্রতিষ্ঠান", "school")}
              {editField("ঠিকানা", "address")}
              {editField("পিতার নাম", "father")}
              {editField("মাতার নাম", "mother")}
            </div>
            {editError && <p className="err mt-2">{editError}</p>}
            <div className="modal-actions mt-2 flex flex-wrap justify-end">
              <Button variant="outline" onClick={() => setEditOpen(false)}><X className="h-4 w-4" /> বাতিল</Button>
              <Button className="bg-[#1b3a9b] hover:bg-[#142a75]" onClick={() => void saveEdit()}>
                <Check className="h-4 w-4" /> সংরক্ষণ করুন
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent className="modal-sm">
            <DialogHeader><DialogTitle>মুছে ফেলবেন?</DialogTitle></DialogHeader>
            <p className="text-[15px] leading-relaxed text-neutral-700">
              {app.name}-এর আবেদন মুছে ফেলা হবে। সঙ্গে সঙ্গে চিরতরে যাবে না —
              ৩০ দিন “মুছে ফেলা” তালিকায় থাকবে, চাইলে ফিরিয়ে আনতে পারবেন।
            </p>
            <div className="modal-actions mt-2 flex flex-wrap justify-end">
              <Button variant="outline" onClick={() => setDeleteOpen(false)}><FaUndo className="h-4 w-4" /> না, থাকুক</Button>
              <Button variant="destructive" onClick={() => { onDelete?.(app.id); setDeleteOpen(false); }}>
                <FaTrashAlt className="h-4 w-4" /> হ্যাঁ, মুছুন
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
