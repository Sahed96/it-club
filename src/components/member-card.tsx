"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FaCheck as Check, FaEye as Eye, FaSearch as FileSearch, FaTimes as X } from "react-icons/fa";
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
}: {
  app: Application;
  onVerify: (id: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const { lang, t, num } = useLang();
  const [open, setOpen] = useState(false);
  // Photos are storage paths in the private bucket; resolve signed URLs.
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    let alive = true;
    const entries = Object.entries(app.photos).filter(([, v]) => v);
    Promise.all(
      entries.map(async ([key, path]) => [key, await signedPhotoUrl(path as string)] as const),
    ).then((pairs) => {
      if (!alive) return;
      const urls: Record<string, string> = {};
      for (const [key, url] of pairs) if (url) urls[key] = url;
      setPhotoUrls(urls);
    });
    return () => {
      alive = false;
    };
  }, [app.photos]);
  return (
    <Card className="bg-[#fffdf4]">
      <CardContent className="pt-4">
        <div className="flex gap-3">
          {photoUrls.photo ? (
            <Image
              src={photoUrls.photo}
              alt={`${app.name}-এর ছবি`}
              width={74}
              height={84}
              className="h-[84px] w-[74px] shrink-0 rounded-lg border object-cover"
              unoptimized
            />
          ) : (
            <div className="flex h-[84px] w-[74px] shrink-0 items-center justify-center rounded-lg border bg-neutral-100 text-xs font-bold text-neutral-500">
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
            <div className="mt-1 flex flex-wrap gap-1.5">
              <StatusBadge status={app.status} />
              {app.memberNo && (
                <span className="rounded-full bg-[#1b3a9b] px-2.5 py-0.5 text-xs font-bold text-white">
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

        <div className="mt-3 flex flex-wrap gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4" /> {t(STR.card.details)}
                </Button>
              }
            />
            <DialogContent className="max-h-[85vh] overflow-y-auto">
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
              <div className="mt-2 flex flex-wrap gap-2">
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
          {app.status === "pending" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onVerify(app.id)}
            >
              <FileSearch className="h-4 w-4" /> {t(STR.card.verifyStart)}
            </Button>
          )}
          {app.status !== "approved" && (
            <Button
              size="sm"
              className="bg-[#009444] hover:bg-[#007a38]"
              onClick={() => onApprove(app.id)}
            >
              <Check className="h-4 w-4" /> {t(STR.card.approve)}
            </Button>
          )}
          {app.status !== "rejected" && (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onReject(app.id)}
            >
              <X className="h-4 w-4" /> {t(STR.card.reject)}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
