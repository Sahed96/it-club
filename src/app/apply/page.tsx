"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FaArrowLeft as ArrowLeft, FaArrowRight as ArrowRight, FaCheck as Check, FaCheckCircle as CheckCircle2, FaCopy as Copy, FaFileAlt as FileText, FaPaperPlane as Send, FaUpload as Upload } from "react-icons/fa";
import gsap from "gsap";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import PhotoUpload from "@/components/photo-upload";
import MoneyText, { MoneyIcon } from "@/components/money-text";
import { CLUB, FEES, SUBJECTS, TOTAL_FEE } from "@/lib/site";
import { STR, genderLabel, payMethodLabel, useLang } from "@/lib/i18n";
import {
  bnToEn,
  compressImage,
  digitsOnly,
  friendlyError,
  generateApplicationId,
  getCurrentUser,
  submitApplication,
  type ApplicationPhotos,
} from "@/lib/store";
import {
  isValidEmail,
  isValidMobile,
  isValidName,
  isValidNid,
  isValidTrxId,
  sanitizeEmail,
  sanitizeMobile,
  sanitizeName,
  sanitizeNid,
  sanitizeText,
  sanitizeTrxId,
} from "@/lib/validation";

type FormData = {
  name: string;
  father: string;
  mother: string;
  gender: string;
  subject: string;
  address: string;
  school: string;
  nid: string;
  mobile: string;
  email: string;
  payMethod: string;
  senderMobile: string;
  trxId: string;
  docsAck: boolean;
  declaration: boolean;
};

const EMPTY: FormData = {
  name: "",
  father: "",
  mother: "",
  gender: "",
  subject: "",
  address: "",
  school: "",
  nid: "",
  mobile: "",
  email: "",
  payMethod: "",
  senderMobile: "",
  trxId: "",
  docsAck: false,
  declaration: false,
};

function Field({
  label,
  required,
  error,
  hint,
  children,
  full,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={`field${full ? " full" : ""}`}>
      <label>
        {label} {required && <span className="req">*</span>}
      </label>
      {children}
      <p className="hint">{hint || ""}</p>
      <p className="err">{error || ""}</p>
    </div>
  );
}

// Success animation: green ring draws itself, tick strokes in, small
// confetti dots burst out. Pure SVG + CSS (transform/opacity/stroke
// only, light on mobile, no external animation file to fetch).
function SuccessCheck() {
  return (
    <div className="success-check" aria-hidden="true">
      <span className="success-confetti">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className={`confetti-dot confetti-dot-${i + 1}`} />
        ))}
      </span>
      <svg viewBox="0 0 96 96" className="success-check-svg">
        <circle className="success-ring" cx="48" cy="48" r="42" />
        <path className="success-tick" d="M30 50 L44 64 L68 36" />
      </svg>
    </div>
  );
}

export default function ApplyPage() {
  const { lang, t, num } = useLang();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState("");
  const [files, setFiles] = useState<Partial<Record<keyof ApplicationPhotos, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<keyof ApplicationPhotos, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previewsRef = useRef(previews);
  previewsRef.current = previews;
  useEffect(
    () => () => {
      Object.values(previewsRef.current).forEach((u) => {
        if (u) URL.revokeObjectURL(u);
      });
    },
    [],
  );

  // Submitting needs an account (RLS: the row belongs to the signed-in
  // applicant). Prefill name/email/mobile from the account when known.
  useEffect(() => {
    let alive = true;
    getCurrentUser()
      .then((user) => {
        if (!alive) return;
        setLoggedIn(Boolean(user));
        if (user) {
          const meta = user.user_metadata ?? {};
          setData((d) => ({
            ...d,
            name: d.name || (typeof meta.name === "string" ? meta.name : ""),
            mobile: d.mobile || (typeof meta.phone === "string" ? meta.phone : ""),
            email: d.email || user.email || "",
          }));
        }
      })
      .catch(() => {
        if (alive) setLoggedIn(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Photo fields — labels come from the i18n dictionary so the form
  // reads in the current language; stored values stay the same.
  const PHOTO_FIELDS = [
    { key: "photo", label: t(STR.apply.photoPassport), required: true },
    { key: "stampPhoto", label: t(STR.apply.photoStamp), required: true },
    { key: "nidPhoto", label: t(STR.apply.photoNid), required: true },
    { key: "parentNidPhoto", label: t(STR.apply.photoParentNid), required: true },
    { key: "guardianSign", label: t(STR.apply.photoGuardianSign), required: true },
  ] as const;

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  function goStep(next: number, scroll = true) {
    setStep(next);
    setSummary("");
    const el = panelRef.current;
    if (el && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
    }
    if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Pure per-step check: returns the error map, touches no state, so
  // submit can check every step at once (the old chained validateStep
  // calls overwrote each other's errors and always jumped to step 1).
  function stepErrors(n: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (n === 1) {
      if (!isValidName(data.name)) e.name = t(STR.apply.errName);
      if (!isValidName(data.father)) e.father = t(STR.apply.errFather);
      if (!isValidName(data.mother)) e.mother = t(STR.apply.errMother);
      if (!data.gender) e.gender = t(STR.apply.errGender);
      if (!data.subject) e.subject = t(STR.apply.errSubject);
    }
    if (n === 2) {
      if (data.address.trim().length < 10) e.address = t(STR.apply.errAddress);
      if (!isValidNid(data.nid)) e.nid = t(STR.apply.errNid);
      if (!isValidMobile(data.mobile)) e.mobile = t(STR.apply.errMobile);
      if (!isValidEmail(data.email)) e.email = t(STR.apply.errEmail);
      for (const f of PHOTO_FIELDS) {
        const file = files[f.key];
        if (!file) e[f.key] = `${f.label} ${t(STR.apply.errPhoto)}`;
        else if (!file.type.startsWith("image/")) e[f.key] = t(STR.apply.errPhotoType);
        else if (file.size > 2 * 1024 * 1024) e[f.key] = t(STR.apply.errPhotoSize);
      }
      if (!data.docsAck) e.docsAck = t(STR.apply.errDocsAck);
      if (!data.declaration) e.declaration = t(STR.apply.errDeclaration);
    }
    if (n === 3) {
      if (!data.payMethod) e.payMethod = t(STR.apply.errPayMethod);
      if (!isValidMobile(data.senderMobile)) e.senderMobile = t(STR.apply.errSender);
      if (!isValidTrxId(data.trxId)) e.trxId = t(STR.apply.errTrx);
    }
    return e;
  }

  // Move focus to the first invalid field so the applicant lands on
  // exactly what to fix (input, dropdown, upload box or checkbox —
  // all carry aria-invalid when they have an error).
  function focusFirstError() {
    window.setTimeout(() => {
      const el = panelRef.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"]',
      );
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }, 80);
  }

  // Required fields gate every step: nothing moves forward until the
  // current step is fully valid.
  function nextStep() {
    const e = stepErrors(step);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      setSummary(t(STR.apply.errSummary));
      focusFirstError();
      return;
    }
    goStep(step + 1);
  }

  function onPhoto(key: keyof ApplicationPhotos, file: File | undefined) {
    // Revoke the old preview URL: unrevoked object URLs keep the whole
    // file alive in memory for the life of the tab.
    setPreviews((p) => {
      if (p[key]) URL.revokeObjectURL(p[key]);
      const n = { ...p };
      if (file) n[key] = URL.createObjectURL(file);
      else delete n[key];
      return n;
    });
    if (!file) {
      setFiles((f) => {
        const n = { ...f };
        delete n[key];
        return n;
      });
      return;
    }
    setFiles((f) => ({ ...f, [key]: file }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  async function submit() {
    if (submitting) return;
    // Re-check every step, not just the review screen: an earlier
    // field cleared after passing its step must still block submit.
    for (const n of [1, 2, 3]) {
      const e = stepErrors(n);
      if (Object.keys(e).length > 0) {
        setErrors(e);
        goStep(n, false);
        setSummary(t(STR.apply.errSummary));
        focusFirstError();
        return;
      }
    }
    if (loggedIn === false) {
      const message = "আবেদন জমা দিতে আগে লগইন বা রেজিস্ট্রেশন করুন।";
      setSummary(message);
      toast.error(message);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setSubmitting(true);
    try {
      const photos: ApplicationPhotos = {};
      for (const f of PHOTO_FIELDS) {
        const file = files[f.key];
        if (file) photos[f.key] = await compressImage(file);
      }
      const app = {
        id: generateApplicationId(),
        name: data.name.trim(),
        father: data.father.trim(),
        mother: data.mother.trim(),
        gender: data.gender,
        subject: data.subject,
        address: data.address.trim(),
        school: data.school.trim(),
        nid: digitsOnly(data.nid),
        mobile: digitsOnly(data.mobile),
        email: data.email.trim(),
        payMethod: data.payMethod,
        senderMobile: digitsOnly(data.senderMobile),
        trxId: bnToEn(data.trxId).replace(/\s/g, "").toUpperCase(),
        photos,
        status: "pending" as const,
        paymentStatus: "অযাচাইকৃত",
        memberNo: "",
        createdAt: new Date().toISOString(),
      };
      const saved = await submitApplication(app);
      setSubmittedId(saved.id);
      setSuccessOpen(true);
      toast.success(t(STR.apply.successTitle));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const message = friendlyError(err);
      setSummary(message);
      toast.error(message);
      if (message.includes("লগইন")) setLoggedIn(false);
    } finally {
      setSubmitting(false);
    }
  }

  function copyId() {
    navigator.clipboard?.writeText(submittedId).then(
      () => toast.success(t(STR.apply.copied)),
      () => toast.error(t(STR.apply.copyFail)),
    );
  }

  if (submittedId) {
    return (
      <>
      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent className="success-modal">
          <div className="success-modal-inner">
            <SuccessCheck />
            <DialogTitle className="success-modal-title">
              {t(STR.apply.successTitle)}
            </DialogTitle>
            <DialogDescription className="success-modal-desc">
              {t(STR.apply.successSave)}
            </DialogDescription>
            <div className="success-modal-id num-latin">{submittedId}</div>
            <p className="success-modal-status">{t(STR.apply.successStatus)}</p>
            <p className="success-modal-next">{t(STR.apply.successNext)}</p>
            <div className="success-modal-actions">
              <Button type="button" variant="outline" onClick={copyId} className="font-bold">
                <Copy className="h-4 w-4" /> {t(STR.apply.copyId)}
              </Button>
              <Button
                className="bg-[#1b3a9b] font-extrabold hover:bg-[#142a75]"
                render={<Link href="/status" />}
              >
                {t(STR.apply.successViewStatus)}
              </Button>
              <Button type="button" variant="outline" onClick={() => setSuccessOpen(false)}>
                {t(STR.apply.successClose)}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <div className="success-box">
        <SuccessCheck />
        <h2>
          <CheckCircle2 className="mr-2 inline h-7 w-7" />
          {t(STR.apply.successTitle)}
        </h2>
        <p className="mt-2 font-semibold">
          {t(STR.apply.successSave)}
        </p>
        <div className="app-id-big num-latin">{submittedId}</div>
        <Button
          type="button"
          variant="outline"
          onClick={copyId}
          className="font-bold"
        >
          <Copy className="h-4 w-4" /> {t(STR.apply.copyId)}
        </Button>
        <p className="mt-3">
          {t(STR.apply.successStatus)}
        </p>
        <p className="mt-4 flex flex-wrap justify-center gap-3">
          <Button className="bg-[#1b3a9b] font-extrabold hover:bg-[#142a75]" render={<Link href="/status" />}>{t(STR.apply.successViewStatus)}
          </Button>
          <Button variant="outline" render={<Link href="/" />}>{t(STR.common.backHome)}
          </Button>
        </p>
      </div>
      </>
    );
  }

  const reviewRows: [string, string][] = [
    [t(STR.apply.fName), data.name],
    [t(STR.apply.fFather), data.father],
    [t(STR.apply.fMother), data.mother],
    [t(STR.apply.fGender), genderLabel(data.gender, t)],
    [t(STR.apply.fSubject), data.subject],
    [t(STR.apply.fAddress), data.address],
    [t(STR.apply.fSchool), data.school || "—"],
    [t(STR.apply.fNid), data.nid],
    [t(STR.apply.fMobile), data.mobile],
    [t(STR.apply.fEmail), data.email],
    [t(STR.apply.payMethod), payMethodLabel(data.payMethod, lang)],
    [t(STR.apply.senderMobile), data.senderMobile],
    ["TrxID", bnToEn(data.trxId).toUpperCase()],
    [t(STR.apply.payTotal), `${num(TOTAL_FEE)} ${lang === "bn" ? "টাকা" : "BDT"}`],
  ];

  const stepNav = (
    <div className="step-nav">
      {step > 1 ? (
        <Button type="button" variant="outline" onClick={() => goStep(step - 1)}>
          <ArrowLeft className="h-4 w-4" /> {t(STR.apply.prev)}
        </Button>
      ) : (
        <span />
      )}
      {step < 4 ? (
        <Button
          type="button"
          className="bg-[#1b3a9b] font-extrabold hover:bg-[#142a75]"
          onClick={nextStep}
        >
          {t(STR.apply.next)} <ArrowRight className="h-4 w-4" />
        </Button>
      ) : (
        <Button
          type="button"
          className="bg-[#1b3a9b] font-extrabold hover:bg-[#142a75]"
          onClick={submit}
          disabled={submitting}
        >
          <Send className="h-4 w-4" />
          {submitting ? t(STR.apply.submitting) : t(STR.apply.submit)}
        </Button>
      )}
    </div>
  );

  return (
    <>
      <div className="page-title">
        <div className="bn">{t(STR.apply.title)}</div>
        <div className="en">{CLUB.nameEn}</div>
        <div className="established">{CLUB.established}</div>
      </div>

      <div className="form-shell">

      <p className="form-intro">
        {t(STR.apply.intro)}
      </p>

      {loggedIn === false && (
        <p className="mx-auto mb-4 flex max-w-[760px] flex-wrap items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-center text-[15px] font-bold text-amber-900">
          আবেদন জমা দিতে আগে লগইন বা রেজিস্ট্রেশন করুন।
          <Link href="/admin" className="text-[#1b3a9b] underline">
            লগইন করুন
          </Link>
        </p>
      )}

      <div className="steps-bar" role="list" aria-label={t(STR.apply.title)}>
        {STR.apply.steps.map((s, i) => (
          <div
            key={t(s)}
            role="listitem"
            aria-current={step === i + 1 ? "step" : undefined}
            className={`step-chip${step === i + 1 ? " active" : ""}${step > i + 1 ? " done" : ""}`}
          >
            {t(s)}
          </div>
        ))}
      </div>
      <Progress value={(step / 4) * 100} className="mb-4 h-2" aria-label={`${lang === "bn" ? "ধাপ" : "Step"} ${num(step)} / ${num(4)}`} />
      {summary && (
        <div className="error-summary show" role="alert">
          {summary}
        </div>
      )}

      <div ref={panelRef}>
        {step === 1 && (
          <fieldset className="group">
            <legend>
              {t(STR.apply.step1Title)}{" "}
              {lang === "bn" && <span className="en">Personal Information</span>}
            </legend>
            <div className="fgrid">
              <Field label={t(STR.apply.fName)} required error={errors.name}>
                <Input value={data.name} onChange={(e) => set("name", sanitizeName(e.target.value))} autoComplete="name" maxLength={80} aria-invalid={Boolean(errors.name)} placeholder="আপনার পুরো নাম লিখুন" />
              </Field>
              <Field label={t(STR.apply.fFather)} required error={errors.father}>
                <Input value={data.father} onChange={(e) => set("father", sanitizeName(e.target.value))} maxLength={80} aria-invalid={Boolean(errors.father)} placeholder="পিতার পুরো নাম লিখুন" />
              </Field>
              <Field label={t(STR.apply.fMother)} required error={errors.mother}>
                <Input value={data.mother} onChange={(e) => set("mother", sanitizeName(e.target.value))} maxLength={80} aria-invalid={Boolean(errors.mother)} placeholder="মাতার পুরো নাম লিখুন" />
              </Field>
              <Field label={t(STR.apply.fGender)} required error={errors.gender}>
                <Select value={data.gender} onValueChange={(v) => set("gender", v ?? "")}>
                  <SelectTrigger aria-invalid={Boolean(errors.gender)}>
                    <SelectValue placeholder={t(STR.apply.select)} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="পুরুষ">{t(STR.apply.genderMale)}</SelectItem>
                    <SelectItem value="মহিলা">{t(STR.apply.genderFemale)}</SelectItem>
                    <SelectItem value="অন্যান্য">{t(STR.apply.genderOther)}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t(STR.apply.fSubject)} required error={errors.subject} full>
                <Select value={data.subject} onValueChange={(v) => set("subject", v ?? "")}>
                  <SelectTrigger aria-invalid={Boolean(errors.subject)}>
                    <SelectValue placeholder={t(STR.apply.select)} />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            {stepNav}
          </fieldset>
        )}

        {step === 2 && (
          <>
            <fieldset className="group">
              <legend>
                {t(STR.apply.step2Title)}{" "}
                {lang === "bn" && <span className="en">Education &amp; Contact</span>}
              </legend>
              <div className="fgrid">
                <Field label={t(STR.apply.fAddress)} required error={errors.address} full>
                  <textarea
                    id="f-address"
                    value={data.address}
                    onChange={(e) => set("address", sanitizeText(e.target.value, 300))}
                    maxLength={300}
                    aria-invalid={Boolean(errors.address)}
                    placeholder={t(STR.apply.addressPh)}
                    autoComplete="street-address"
                  />
                </Field>
                <Field label={t(STR.apply.fSchool)} error={errors.school}>
                  <Input
                    value={data.school}
                    onChange={(e) => set("school", sanitizeText(e.target.value, 120))}
                    maxLength={120}
                    placeholder={t(STR.apply.schoolPh)}
                  />
                </Field>
                <Field
                  label={t(STR.apply.fNid)}
                  required
                  error={errors.nid}
                  hint={`${t(STR.apply.nidHint)}${data.nid ? ` (${num(data.nid.length)} অঙ্ক লেখা হয়েছে)` : ""}`}
                >
                  <Input value={data.nid} onChange={(e) => set("nid", sanitizeNid(e.target.value))} inputMode="numeric" autoComplete="off" maxLength={17} aria-invalid={Boolean(errors.nid)} placeholder="NID / জন্ম নিবন্ধন নম্বর লিখুন" />
                </Field>
                <Field
                  label={t(STR.apply.fMobile)}
                  required
                  error={errors.mobile}
                  hint={`${t(STR.apply.mobileHint)}${data.mobile ? ` (${num(data.mobile.length)}/১১ অঙ্ক)` : ""}`}
                >
                  <Input value={data.mobile} onChange={(e) => set("mobile", sanitizeMobile(e.target.value))} type="tel" inputMode="tel" autoComplete="tel" maxLength={11} aria-invalid={Boolean(errors.mobile)} placeholder="01XXXXXXXXX" />
                </Field>
                <Field label={t(STR.apply.fEmail)} required error={errors.email}>
                  <Input value={data.email} onChange={(e) => set("email", sanitizeEmail(e.target.value))} type="email" inputMode="email" autoComplete="email" maxLength={254} aria-invalid={Boolean(errors.email)} placeholder="example@mail.com" />
                </Field>
              </div>
            </fieldset>

            <fieldset className="group">
              <legend>
                {t(STR.apply.docsTitle)}{" "}
                {lang === "bn" && <span className="en">Documents</span>}
              </legend>
              <p className="papers">
                {t(STR.apply.docsNote)}
              </p>
              {PHOTO_FIELDS.map((f) => (
                <PhotoUpload
                  key={f.key}
                  label={f.label}
                  required={f.required}
                  error={errors[f.key]}
                  file={files[f.key]}
                  preview={previews[f.key]}
                  onChange={(file) => onPhoto(f.key, file)}
                  onError={(msg) => setErrors((e) => ({ ...e, [f.key]: msg }))}
                />
              ))}
              <div className="check-field">
                <Label className="check-label" htmlFor="f-docs-ack">
                  <Checkbox
                    id="f-docs-ack"
                    aria-invalid={Boolean(errors.docsAck)}
                    checked={data.docsAck}
                    onCheckedChange={(v) => set("docsAck", v === true)}
                  />
                  <span>
                    {t(STR.apply.docsAck)}{" "}
                    <span className="req">*</span>
                  </span>
                </Label>
                <p className="err">{errors.docsAck || ""}</p>
              </div>
              <div className="check-field">
                <Label className="check-label" htmlFor="f-declaration">
                  <Checkbox
                    id="f-declaration"
                    aria-invalid={Boolean(errors.declaration)}
                    checked={data.declaration}
                    onCheckedChange={(v) => set("declaration", v === true)}
                  />
                  <span>
                    {t(STR.apply.declaration)} <span className="req">*</span>
                  </span>
                </Label>
                <p className="err">{errors.declaration || ""}</p>
              </div>
              {stepNav}
            </fieldset>
          </>
        )}

        {step === 3 && (
          <fieldset className="group">
            <legend>
              {t(STR.apply.step3Title)}{" "}
              {lang === "bn" && <span className="en">Payment — বিকাশ / নগদ</span>}
            </legend>
            <table className="fee">
              <tbody>
                {FEES.map((f) => (
                  <tr key={f.no}>
                    <td className="c1">{num(f.no)}</td>
                    <td>{lang === "bn" ? f.label : f.labelEn}</td>
                    <td className="c3"><MoneyText text={lang === "bn" ? f.amount : f.amountEn} /></td>
                  </tr>
                ))}
                <tr>
                  <td className="c1" />
                  <td>
                    <strong>{t(STR.apply.payTotal)}</strong>
                  </td>
                  <td className="c3">
                    <strong className="money-amount"><MoneyIcon />{num(TOTAL_FEE)} {lang === "bn" ? "টাকা" : "BDT"}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="pay-note">
              <MoneyText text={t(STR.apply.payNote)} />
            </div>
            <div className="fgrid">
              <Field label={t(STR.apply.payMethod)} required error={errors.payMethod}>
                <Select value={data.payMethod} onValueChange={(v) => set("payMethod", v ?? "")}>
                  <SelectTrigger aria-invalid={Boolean(errors.payMethod)}>
                    <SelectValue placeholder={t(STR.apply.select)} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="বিকাশ">{payMethodLabel("বিকাশ", lang)}</SelectItem>
                    <SelectItem value="নগদ">{payMethodLabel("নগদ", lang)}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t(STR.apply.senderMobile)} required error={errors.senderMobile}>
                <Input value={data.senderMobile} onChange={(e) => set("senderMobile", sanitizeMobile(e.target.value))} type="tel" inputMode="tel" maxLength={11} aria-invalid={Boolean(errors.senderMobile)} placeholder="যে নম্বর থেকে টাকা পাঠিয়েছেন" />
              </Field>
              <Field
                label="Transaction ID (TrxID)"
                required
                error={errors.trxId}
                hint={t(STR.apply.trxHint)}
                full
              >
                <Input
                  value={data.trxId}
                  onChange={(e) => set("trxId", sanitizeTrxId(e.target.value))}
                  inputMode="text"
                  autoComplete="off"
                  maxLength={15}
                  aria-invalid={Boolean(errors.trxId)}
                  placeholder="যেমন: 9HX7K2M4PQ"
                  style={{ textTransform: "uppercase" }}
                />
              </Field>
            </div>
            {stepNav}
          </fieldset>
        )}

        {step === 4 && (
          <fieldset className="group">
            <legend>
              {t(STR.apply.step4Title)}{" "}
              {lang === "bn" && <span className="en">Review</span>}
            </legend>
            <p className="form-intro">
              {t(STR.apply.reviewIntro)}
            </p>
            <table className="review-table">
              <tbody>
                {reviewRows.map(([k, v]) => (
                  <tr key={k}>
                    <th>{k}</th>
                    <td><MoneyText text={v} /></td>
                  </tr>
                ))}
                <tr>
                  <th>{t(STR.apply.reviewPhotos)}</th>
                  <td>
                    {Object.values(previews).filter(Boolean).length > 0 ? (
                      Object.values(previews).map((src, i) =>
                        src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={i} src={src} alt={t(STR.apply.photoPreview)} />
                        ) : null,
                      )
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
            {stepNav}
          </fieldset>
        )}
      </div>

      <div className="apply-note">
        <p>
          <FileText className="h-5 w-5 shrink-0" />
          <span><MoneyText text={t(STR.apply.feeLine)} /></span>
        </p>
        <p>
          <Upload className="h-5 w-5 shrink-0" />
          <span>{t(STR.apply.compressNote)}</span>
        </p>
      </div>
      </div>

      {submitting && (
        <div className="submit-overlay" role="status" aria-live="polite">
          <div className="submit-overlay-card">
            <span className="submit-spinner" aria-hidden="true" />
            <p className="submit-overlay-title">{t(STR.apply.submitting)}</p>
            <p className="submit-overlay-note">{t(STR.apply.submittingWait)}</p>
          </div>
        </div>
      )}
    </>
  );
}
