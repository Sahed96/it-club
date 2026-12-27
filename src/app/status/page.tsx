"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight as ArrowRight, FaIdCard as IdCard, FaLock as Lock, FaSearch as SearchCheck, FaShieldAlt as ShieldCheck, FaTimesCircle as XCircle, FaBolt as Zap } from "react-icons/fa";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import DigitalCard from "@/components/digital-card";
import GoogleButton from "@/components/google-button";
import LoginSplit from "@/components/login-split";
import StatusBadge from "@/components/status-badge";
import ProfileHeader, { profileFromUser } from "@/components/profile-header";
import {
  digitsOnly,
  fetchApplicationStatus,
  fetchMyApplication,
  friendlyError,
  getCurrentUser,
  isCurrentUserAdmin,
  requestCancelRemote,
  signOut,
  subscribeApplications,
  type Application,
} from "@/lib/store";
import {
  STR,
  payMethodLabel,
  paymentStatusLabel,
  useLang,
} from "@/lib/i18n";
import {
  isValidAppId,
  isValidMobile,
  sanitizeAppId,
  sanitizeMobile,
} from "@/lib/validation";

export default function StatusPage() {
  const { lang, t } = useLang();
  const [mobile, setMobile] = useState("");
  const [appId, setAppId] = useState("");
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [app, setApp] = useState<Application | null>(null);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  // False until the admin check finishes, so an admin never briefly
  // sees the applicant "আবেদন করা নেই" card.
  const [adminChecked, setAdminChecked] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  // True when the shown application is the signed-in applicant's own
  // (full row, cancel allowed); false for the public ID+mobile lookup.
  const [ownApp, setOwnApp] = useState(false);
  const [mineLoaded, setMineLoaded] = useState(false);
  // Signed-in profile (name/photo/email) for the dashboard profile card.
  const [profile, setProfile] = useState<{
    name: string;
    email: string;
    avatar: string;
  } | null>(null);
  // False until the session check finishes, so logged-in users never
  // briefly see the Google button / login pills / apply link.
  const [authChecked, setAuthChecked] = useState(false);

  // Signed-in applicants see their own application at once, live via
  // realtime (approve/reject reflects without refresh).
  useEffect(() => {
    let alive = true;
    isCurrentUserAdmin()
      .then((v) => {
        if (!alive) return;
        setAdminLoggedIn(v);
        setAdminChecked(true);
      })
      .catch(() => {
        if (alive) setAdminChecked(true);
      });
    getCurrentUser()
      .then((user) => {
        if (!alive) return;
        setAuthChecked(true);
        if (!user) return;
        setProfile(profileFromUser(user));
      })
      .catch(() => { if (alive) setAuthChecked(true); });
    const loadMine = () => {
      fetchMyApplication()
        .then((mine) => {
          if (!alive) return;
          setMineLoaded(true);
          if (!mine) {
            // Rejected/removed since last load: never keep showing the
            // stale application as if it were still live.
            setApp(null);
            setOwnApp(false);
            setSearched(false);
            return;
          }
          setApp(mine);
          setOwnApp(true);
          setSearched(true);
        })
        .catch(() => { if (alive) setMineLoaded(true); });
    };
    loadMine();
    // Realtime websocket only for a signed-in applicant; a logged-out
    // visitor using ID+mobile lookup does not need a live socket open.
    let unsubscribe: (() => void) | undefined;
    getCurrentUser()
      .then((user) => {
        if (alive && user) unsubscribe = subscribeApplications(loadMine);
      })
      .catch(() => {});
    return () => {
      alive = false;
      unsubscribe?.();
    };
  }, []);

  async function lookup() {
    const m = digitsOnly(mobile);
    if (!isValidMobile(m)) {
      setError(t(STR.status.errMobile));
      return;
    }
    if (!isValidAppId(appId)) {
      setError("সঠিক আবেদন নম্বর লিখুন (যেমন: ITC-2026-1234)।");
      return;
    }
    setError("");
    setSearching(true);
    try {
      const found = await fetchApplicationStatus(appId, m);
      setApp(
        found
          ? {
              ...found,
              father: "",
              mother: "",
              gender: "",
              school: "",
              address: "",
              nid: "",
              mobile: m,
              email: "",
              payMethod: "",
              senderMobile: "",
              trxId: "",
              photos: {},
            }
          : null,
      );
      setOwnApp(false);
      setSearched(true);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setSearching(false);
    }
  }

  async function doCancel() {
    if (!app) return;
    try {
      const updated = await requestCancelRemote(app.id);
      setApp(updated);
      toast.success(t(STR.status.cancelSent));
    } catch (err) {
      toast.error(friendlyError(err));
    }
    setCancelOpen(false);
  }

  const loggedOut = authChecked && !profile;

  return (
    <>
      {!profile && (
        <div className="page-title">
          <div className="bn">{t(STR.status.title)}</div>
          <div className="en">{STR.status.title.en}</div>
          <div className="established">{t(STR.status.sub)}</div>
        </div>
      )}

      <div className="dash-wrap">
        {profile && (
          <ProfileHeader
            profile={profile}
            onLogout={async () => { await signOut(); setProfile(null); setAdminLoggedIn(false); setOwnApp(false); setApp(null); setSearched(false); }}
            statusLine={
              ownApp && app ? (
                <>
                  {t(STR.status.statusLabel)}{" "}
                  <StatusBadge status={app.status} user />
                </>
              ) : adminLoggedIn ? (
                "আপনি অ্যাডমিন হিসেবে লগইন করা আছেন"
              ) : (
                "আপনার আবেদনের অবস্থা নিচে দেখুন"
              )
            }
          >
            {adminLoggedIn && (
              <Button className="profile-admin-btn" render={<Link href="/admin" />}>
                <ShieldCheck className="h-6 w-6" /> অ্যাডমিন ড্যাশবোর্ডে যান
              </Button>
            )}
          </ProfileHeader>
        )}
        {profile && adminChecked && !adminLoggedIn && mineLoaded && !ownApp && (
          <div className="no-app-card">
            <p className="no-app-title">আপনার আবেদন করা নেই</p>
            <p className="no-app-text">
              এই মুহূর্তে আপনার কোনো আবেদন জমা নেই। আবেদন করলে এখানেই
              আবেদনের অবস্থা, সদস্য নম্বর ও ডিজিটাল কার্ড দেখতে পারবেন।
            </p>
            <Button className="no-app-btn" render={<Link href="/apply" />}>
              আবেদন করুন <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        )}
        <LoginSplit
          variant="search"
          artLabel={t(STR.status.lookupBtn)}
          caption={t(STR.login.statusSide)}
          title={
            <>
              <SearchCheck className="mr-2 inline h-6 w-6" />
              {t(STR.status.lookupTitle)}
            </>
          }
          pills={
            loggedOut
              ? [
                  { icon: Lock, text: t(STR.login.secure) },
                  { icon: IdCard, text: t(STR.login.statusPill2) },
                  { icon: Zap, text: t(STR.login.statusPill3) },
                ]
              : []
          }
          footer={
            loggedOut ? (
              <Link href="/apply" className="text-[#1b3a9b] hover:underline">
                {t(STR.login.statusApply)} <ArrowRight className="inline h-4 w-4" />
              </Link>
            ) : undefined
          }
        >
          <div className="space-y-6">
            <div className="auth-field">
              <Label htmlFor="st-mobile">{t(STR.status.mobileLabel)}</Label>
              <Input
                id="st-mobile"
                type="tel"
                inputMode="tel"
                value={mobile}
                onChange={(e) => setMobile(sanitizeMobile(e.target.value))}
                placeholder="01XXXXXXXXX"
                maxLength={11}
                autoComplete="tel"
                onKeyDown={(e) => { if (e.key === "Enter") void lookup(); }}
              />
            </div>
            <div className="auth-field">
              <Label htmlFor="st-id">{t(STR.status.idLabel)}</Label>
              <Input
                id="st-id"
                value={appId}
                onChange={(e) => setAppId(sanitizeAppId(e.target.value))}
                placeholder="ITC-2026-XXXX"
                autoComplete="off"
                maxLength={20}
                style={{ textTransform: "uppercase" }}
                onKeyDown={(e) => { if (e.key === "Enter") void lookup(); }}
              />
              <p className="hint">
                {t(STR.status.idHint)}
              </p>
            </div>
            {error && <p className="err">{error}</p>}
            <Button
              className="auth-submit-btn h-14 w-full rounded-[14px] bg-[#1b3a9b] text-[18px] font-extrabold shadow-[0_10px_24px_rgba(27,58,155,.28)] hover:bg-[#142a75]"
              onClick={lookup}
              disabled={searching}
            >
              <SearchCheck className="h-5 w-5" /> {searching ? "খোঁজা হচ্ছে…" : t(STR.status.lookupBtn)}
            </Button>
          </div>
          {loggedOut && (
            <GoogleButton context={t(STR.status.googleContext)} redirectPath="/status" />
          )}
        </LoginSplit>

        {searched && !app && (
          <Card className="mx-auto max-w-[560px] border-red-300 bg-red-50">
            <CardContent className="p-6 text-center text-[17px] font-semibold leading-relaxed text-red-800">
              {t(STR.status.notFound)}
            </CardContent>
          </Card>
        )}

        {app && (
          <div className="status-result mx-auto max-w-[640px] space-y-5">
            <Card className="rounded-[20px] border-[#eef2f7] bg-white shadow-[0_10px_30px_rgba(27,58,155,.10)]">
              <CardContent className="p-6 sm:p-8">
                <p className="status-line">
                  {t(STR.status.statusLabel)} <StatusBadge status={app.status} user />
                </p>
                <dl className="mt-5 space-y-3 text-[17px] leading-relaxed">
                  <div>
                    <dt className="font-bold text-neutral-600">{t(STR.status.nameLabel)} </dt>
                    <dd className="inline font-semibold">{app.name}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-neutral-600">{t(STR.status.idLabel)}: </dt>
                    <dd className="inline num-latin font-bold">{app.id}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-neutral-600">{t(STR.status.paymentLabel)} </dt>
                    <dd className="inline">
                      {app.trxId ? (
                        <>
                          {payMethodLabel(app.payMethod, lang)} — TrxID:{" "}
                          <span className="num-latin font-bold">{app.trxId}</span> (
                          {paymentStatusLabel(app.paymentStatus, t)})
                        </>
                      ) : (
                        paymentStatusLabel(app.paymentStatus, t)
                      )}
                    </dd>
                  </div>
                  {app.memberNo && (
                    <div>
                      <dt className="font-bold text-neutral-600">{t(STR.status.memberNoLabel)} </dt>
                      <dd className="inline num-latin font-bold text-[#009444]">
                        {app.memberNo}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-bold text-neutral-600">{t(STR.status.subjectLabel)} </dt>
                    <dd className="inline">{app.subject}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {app.status === "approved" && app.memberNo && (
              <DigitalCard app={app} />
            )}
            {app.status === "pending" && (
              <p className="text-center font-semibold text-neutral-600">
                {t(STR.status.pendingMsg)}
              </p>
            )}
            {app.status === "rejected" && (
              <p className="text-center font-semibold text-red-700">
                {t(STR.status.rejectedMsg)}
              </p>
            )}
            {app.cancelRequested && app.status !== "rejected" && (
              <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-center text-sm font-bold text-amber-900">
                {t(STR.status.cancelRequested)}
              </p>
            )}
            {ownApp &&
              (app.status === "pending" || app.status === "verifying") &&
              !app.cancelRequested && (
                <>
                  <p className="text-center">
                    <Button variant="outline" onClick={() => setCancelOpen(true)}>
                      <XCircle className="h-4 w-4" /> {t(STR.status.cancelBtn)}
                    </Button>
                  </p>
                  <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
                    <DialogContent className="modal-sm">
                      <DialogHeader>
                        <DialogTitle>{t(STR.status.cancelTitle)}</DialogTitle>
                      </DialogHeader>
                      <p className="text-[15px] text-neutral-700">
                        {t(STR.status.cancelText)}
                      </p>
                      <div className="mt-4 flex flex-wrap justify-end gap-3">
                        <Button variant="outline" onClick={() => setCancelOpen(false)}>
                          {t(STR.status.cancelKeep)}
                        </Button>
                        <Button variant="destructive" onClick={doCancel}>
                          {t(STR.status.cancelConfirm)}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </>
              )}
            <div className="dash-actions">
              <Button render={<Link href="/apply" />}>আবেদন করুন</Button>
              <Button variant="outline" render={<Link href="/" />}>{t(STR.common.backHome)} <ArrowRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-neutral-600">
          {t(STR.status.contactLine)}
        </p>
      </div>
    </>
  );
}
