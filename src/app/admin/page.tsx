"use client";

import { useEffect, useMemo, useState } from "react";
import { FaAward as BadgeCheck, FaCheck as Check, FaLock as Lock, FaSignInAlt as LogIn, FaSignOutAlt as LogOut, FaPlus as Plus, FaSearch as Search, FaShieldAlt as ShieldCheck, FaTimes as X, FaUserPlus, FaEnvelope, FaMobileAlt, FaUser } from "react-icons/fa";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import GoogleButton from "@/components/google-button";
import LoginSplit from "@/components/login-split";
import MemberCard from "@/components/member-card";
import {
  ADMIN_SESSION_KEY,
  confirmCancel,
  countMembers,
  digitsOnly,
  dismissCancelRequest,
  findApplicationsByMobile,
  generateMemberNo,
  loadApplications,
  saveManualMember,
  updateApplication,
  type Application,
  type ApplicationStatus,
} from "@/lib/store";
import { STR, payMethodLabel, useLang } from "@/lib/i18n";
import { SUBJECTS } from "@/lib/site";

const DEMO_USER = "admin";
const DEMO_PASS = "admin123";

export default function AdminPage() {
  const { lang, t, num } = useLang();
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regPass2, setRegPass2] = useState("");
  const [regError, setRegError] = useState("");
  const [apps, setApps] = useState<Application[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ApplicationStatus>("all");
  // Manual member entry (offline forms).
  const [entryOpen, setEntryOpen] = useState(false);
  const [entryName, setEntryName] = useState("");
  const [entryFather, setEntryFather] = useState("");
  const [entryMobile, setEntryMobile] = useState("");
  const [entrySubject, setEntrySubject] = useState("");
  const [entrySchool, setEntrySchool] = useState("");
  const [entryPayMethod, setEntryPayMethod] = useState("");
  const [entryTrx, setEntryTrx] = useState("");
  const [entryError, setEntryError] = useState("");

  useEffect(() => {
    try {
      setAuthed(sessionStorage.getItem(ADMIN_SESSION_KEY) === "1");
    } catch {
      /* ignore */
    }
    setApps(loadApplications());
  }, []);

  function login() {
    // Demo-only login. Later: Supabase Auth (email + password).
    if (email.trim() === DEMO_USER && password === DEMO_PASS) {
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      setAuthed(true);
      setLoginError("");
      toast.success(t(STR.admin.loginOk));
    } else {
      setLoginError(t(STR.admin.loginError));
    }
  }

  function register() {
    if (!regName.trim()) return setRegError("আপনার নাম লিখুন।");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim()))
      return setRegError("সঠিক ইমেইল ঠিকানা লিখুন।");
    if (!/^01[3-9]\d{8}$/.test(digitsOnly(regPhone)))
      return setRegError("সঠিক ১১ অঙ্কের মোবাইল নম্বর লিখুন।");
    if (regPass.length < 6) return setRegError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
    if (regPass !== regPass2) return setRegError("দুইবার দেওয়া পাসওয়ার্ড মিলছে না।");
    setRegError("");
    // Account creation wires to Supabase Auth next; keep the flow honest.
    toast.success("রেজিস্ট্রেশনের তথ্য ঠিক আছে — অ্যাকাউন্ট তৈরি Supabase Auth যুক্ত হলেই চালু হবে। এখন লগইন করুন।");
    setEmail(regEmail.trim());
    setMode("login");
  }

  function logout() {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      /* ignore */
    }
    setAuthed(false);
  }

  function refresh() {
    setApps(loadApplications());
  }

  function onVerify(id: string) {
    updateApplication(id, { status: "verifying", paymentStatus: "যাচাই চলছে" });
    refresh();
    toast.info(t(STR.admin.verifying));
  }

  function onApprove(id: string) {
    const app = apps.find((a) => a.id === id);
    const memberNo = app?.memberNo || generateMemberNo();
    updateApplication(id, {
      status: "approved",
      paymentStatus: "যাচাইকৃত",
      memberNo,
    });
    refresh();
    toast.success(`${t(STR.admin.approved)} ${memberNo}`);
  }

  function onReject(id: string) {
    updateApplication(id, { status: "rejected" });
    refresh();
    toast.error(t(STR.admin.rejected));
  }

  function onConfirmCancel(id: string) {
    confirmCancel(id);
    refresh();
    toast.success(t(STR.admin.cancelDone));
  }

  function onDismissCancel(id: string) {
    dismissCancelRequest(id);
    refresh();
    toast.info(t(STR.admin.cancelDismissed));
  }

  function submitEntry() {
    const mobile = digitsOnly(entryMobile);
    if (!entryName.trim() || !/^01[3-9]\d{8}$/.test(mobile) || !entrySubject) {
      setEntryError(t(STR.admin.entryError));
      return;
    }
    const app = saveManualMember({
      name: entryName,
      father: entryFather,
      mobile,
      subject: entrySubject,
      school: entrySchool,
      payMethod: entryPayMethod,
      trxId: entryTrx,
    });
    setEntryError("");
    setEntryName("");
    setEntryFather("");
    setEntryMobile("");
    setEntrySubject("");
    setEntrySchool("");
    setEntryPayMethod("");
    setEntryTrx("");
    setEntryOpen(false);
    refresh();
    toast.success(`${t(STR.admin.entrySuccess)} ${app.memberNo}`);
  }

  const counts = useMemo(() => {
    const c = { total: apps.length, pending: 0, verifying: 0, approved: 0, rejected: 0 };
    for (const a of apps) c[a.status] += 1;
    return c;
  }, [apps]);

  const cancelRequests = useMemo(
    () => apps.filter((a) => a.cancelRequested),
    [apps],
  );

  const filtered = useMemo(() => {
    const q = query.trim();
    let list = apps;
    if (statusFilter !== "all") list = list.filter((a) => a.status === statusFilter);
    if (!q) return list;
    // Mobile lookup (works with Bengali or Latin digits) — so an applicant
    // who lost the application ID can be found by mobile number.
    const byMobile = findApplicationsByMobile(q);
    const qLower = q.toLowerCase();
    const qDigits = digitsOnly(q);
    const extra = list.filter(
      (a) =>
        a.id.toLowerCase().includes(qLower) ||
        a.name.includes(q) ||
        (qDigits && digitsOnly(a.mobile).includes(qDigits)) ||
        (qDigits && digitsOnly(a.trxId).includes(qDigits)),
    );
    const merged = [...byMobile, ...extra];
    return merged.filter((a, i, arr) => arr.findIndex((x) => x.id === a.id) === i);
  }, [apps, query, statusFilter]);

  return (
    <>
      <div className="page-title">
        <div className="bn">{t(STR.admin.title)}</div>
        <div className="en">{STR.admin.title.en}</div>
        <div className="established">{t(STR.admin.sub)}</div>
      </div>

      <div className="dash-wrap">
        {!authed ? (
          <LoginSplit
            artSrc="/lottie/success-check.json"
            artLabel={t(STR.admin.loginTitle)}
            caption={t(STR.login.adminSide)}
            title={
              <>
                <ShieldCheck className="mr-2 inline h-6 w-6" />
                {mode === "login" ? "লগইন করুন" : "রেজিস্ট্রেশন করুন"}
              </>
            }
            pills={[
              { icon: Lock, text: t(STR.login.secure) },
              { icon: ShieldCheck, text: t(STR.login.adminPill2) },
              { icon: BadgeCheck, text: t(STR.login.adminPill3) },
            ]}
          >
            <div className="auth-toggle" role="group" aria-label="লগইন বা রেজিস্ট্রেশন">
              <button type="button" aria-pressed={mode === "login"} onClick={() => setMode("login")}>
                লগইন
              </button>
              <button type="button" aria-pressed={mode === "register"} onClick={() => setMode("register")}>
                রেজিস্ট্রেশন
              </button>
            </div>
            {mode === "login" ? (
              <div className="auth-panel space-y-6" key="login">
                <div className="auth-field">
                  <Label htmlFor="ad-email">ইমেইল / ফোন নম্বর</Label>
                  <Input id="ad-email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="ইমেইল অথবা 01XXXXXXXXX" autoComplete="username" />
                </div>
                <div className="auth-field">
                  <Label htmlFor="ad-pass">{t(STR.admin.passLabel)}</Label>
                  <Input id="ad-pass" type="password" value={password}
                    onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                    autoComplete="current-password"
                    onKeyDown={(e) => { if (e.key === "Enter") login(); }} />
                </div>
                {loginError && <p className="err">{loginError}</p>}
                <Button className="h-14 w-full rounded-[14px] bg-[#1b3a9b] text-[18px] font-extrabold shadow-[0_10px_24px_rgba(27,58,155,.28)] hover:bg-[#142a75]" onClick={login}>
                  <LogIn className="h-5 w-5" /> {t(STR.admin.loginBtn)}
                </Button>
                <p className="text-center text-[15px] font-semibold text-neutral-600">
                  অ্যাকাউন্ট নেই?{" "}
                  <button type="button" className="font-extrabold text-[#1b3a9b] hover:underline" onClick={() => setMode("register")}>
                    রেজিস্ট্রেশন করুন
                  </button>
                </p>
              </div>
            ) : (
              <div className="auth-panel space-y-6" key="register">
                <div className="auth-field">
                  <Label htmlFor="rg-name"><FaUser className="h-4 w-4 text-[#1b3a9b]" /> নাম *</Label>
                  <Input id="rg-name" value={regName} onChange={(e) => setRegName(e.target.value)}
                    placeholder="আপনার পুরো নাম" autoComplete="name" />
                </div>
                <div className="auth-field">
                  <Label htmlFor="rg-email"><FaEnvelope className="h-4 w-4 text-[#1b3a9b]" /> ইমেইল *</Label>
                  <Input id="rg-email" type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="example@mail.com" autoComplete="email" />
                </div>
                <div className="auth-field">
                  <Label htmlFor="rg-phone"><FaMobileAlt className="h-4 w-4 text-[#1b3a9b]" /> ফোন নম্বর *</Label>
                  <Input id="rg-phone" type="tel" inputMode="tel" value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="tel" />
                </div>
                <div className="auth-field">
                  <Label htmlFor="rg-pass"><Lock className="h-4 w-4 text-[#1b3a9b]" /> পাসওয়ার্ড *</Label>
                  <Input id="rg-pass" type="password" value={regPass} onChange={(e) => setRegPass(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষর" autoComplete="new-password" />
                </div>
                <div className="auth-field">
                  <Label htmlFor="rg-pass2"><Lock className="h-4 w-4 text-[#1b3a9b]" /> আবার পাসওয়ার্ড *</Label>
                  <Input id="rg-pass2" type="password" value={regPass2} onChange={(e) => setRegPass2(e.target.value)}
                    placeholder="পাসওয়ার্ড আবার লিখুন" autoComplete="new-password"
                    onKeyDown={(e) => { if (e.key === "Enter") register(); }} />
                </div>
                {regError && <p className="err">{regError}</p>}
                <Button className="h-14 w-full rounded-[14px] bg-[#1b3a9b] text-[18px] font-extrabold shadow-[0_10px_24px_rgba(27,58,155,.28)] hover:bg-[#142a75]" onClick={register}>
                  <FaUserPlus className="h-5 w-5" /> রেজিস্ট্রেশন করুন
                </Button>
                <p className="text-center text-[15px] font-semibold text-neutral-600">
                  অ্যাকাউন্ট আছে?{" "}
                  <button type="button" className="font-extrabold text-[#1b3a9b] hover:underline" onClick={() => setMode("login")}>
                    লগইন করুন
                  </button>
                </p>
              </div>
            )}
            <GoogleButton context={t(STR.admin.googleContext)} />
          </LoginSplit>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="font-bold text-neutral-700">
                {t(STR.admin.welcome)} {num(counts.total)}
                {lang === "bn" ? "টি" : ""}
              </p>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" /> {t(STR.admin.logout)}
              </Button>
            </div>

            <div className="stat-grid">
              <div className="stat-card">
                <div className="n">{num(counts.total)}</div>
                <div className="l">{t(STR.admin.countTotal)}</div>
              </div>
              <div className="stat-card">
                <div className="n">{num(countMembers())}</div>
                <div className="l">{t(STR.admin.countMembers)}</div>
              </div>
              <div className="stat-card">
                <div className="n">{num(counts.pending)}</div>
                <div className="l">{t(STR.admin.countPending)}</div>
              </div>
              <div className="stat-card">
                <div className="n">{num(counts.verifying)}</div>
                <div className="l">{t(STR.admin.countVerifying)}</div>
              </div>
              <div className="stat-card">
                <div className="n">{num(counts.approved)}</div>
                <div className="l">{t(STR.admin.countApproved)}</div>
              </div>
              <div className="stat-card">
                <div className="n">{num(counts.rejected)}</div>
                <div className="l">{t(STR.admin.countRejected)}</div>
              </div>
            </div>

            {/* Cancel requests from applicants — admin confirms or dismisses. */}
            {cancelRequests.length > 0 && (
              <Card className="mb-4 border-amber-300 bg-amber-50">
                <CardContent className="pt-4">
                  <h3 className="text-lg font-bold text-amber-900">
                    {t(STR.admin.cancelRequests)} ({num(cancelRequests.length)})
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-amber-900">
                    {t(STR.admin.cancelRequestsNote)}
                  </p>
                  <div className="mt-3 space-y-2">
                    {cancelRequests.map((a) => (
                      <div
                        key={a.id}
                        className="flex flex-wrap items-center gap-2 rounded-xl border bg-white p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-bold">{a.name}</p>
                          <p className="text-sm font-semibold text-neutral-600">
                            <span className="num-latin">{a.id}</span> • {num(a.mobile)}
                          </p>
                        </div>
                        <Button size="sm" variant="destructive" onClick={() => onConfirmCancel(a.id)}>
                          <Check className="h-4 w-4" /> {t(STR.admin.cancelConfirmBtn)}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => onDismissCancel(a.id)}>
                          <X className="h-4 w-4" /> {t(STR.admin.cancelDismiss)}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Manual member entry — for members who submitted offline. */}
            <Card className="mb-4">
              <CardContent className="pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold">{t(STR.admin.entryTitle)}</h3>
                  <Button
                    size="sm"
                    variant={entryOpen ? "outline" : "default"}
                    className={entryOpen ? "" : "bg-[#1b3a9b] hover:bg-[#142a75]"}
                    onClick={() => setEntryOpen((v) => !v)}
                  >
                    <Plus className="h-4 w-4" /> {t(STR.admin.entryToggle)}
                  </Button>
                </div>
                {entryOpen && (
                  <div className="mt-4">
                    <p className="mb-3 text-sm font-semibold text-neutral-600">
                      {t(STR.admin.entryNote)}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="en-name">{t(STR.admin.entryName)} *</Label>
                        <Input
                          id="en-name"
                          value={entryName}
                          onChange={(e) => setEntryName(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="en-father">{t(STR.admin.entryFather)}</Label>
                        <Input
                          id="en-father"
                          value={entryFather}
                          onChange={(e) => setEntryFather(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="en-mobile">{t(STR.admin.entryMobile)} *</Label>
                        <Input
                          id="en-mobile"
                          type="tel"
                          inputMode="tel"
                          value={entryMobile}
                          onChange={(e) => setEntryMobile(e.target.value)}
                          placeholder="01XXXXXXXXX"
                        />
                      </div>
                      <div>
                        <Label htmlFor="en-subject">{t(STR.admin.entrySubject)} *</Label>
                        <Select value={entrySubject} onValueChange={(v) => setEntrySubject(v ?? "")}>
                          <SelectTrigger id="en-subject" className="w-full">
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
                      </div>
                      <div>
                        <Label htmlFor="en-school">{t(STR.admin.entrySchool)}</Label>
                        <Input
                          id="en-school"
                          value={entrySchool}
                          onChange={(e) => setEntrySchool(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="en-pay">{t(STR.admin.entryPayMethod)}</Label>
                        <Select value={entryPayMethod} onValueChange={(v) => setEntryPayMethod(v ?? "")}>
                          <SelectTrigger id="en-pay" className="w-full">
                            <SelectValue placeholder={t(STR.apply.select)} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="বিকাশ">{payMethodLabel("বিকাশ", lang)}</SelectItem>
                            <SelectItem value="নগদ">{payMethodLabel("নগদ", lang)}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="en-trx">{t(STR.admin.entryTrx)}</Label>
                        <Input
                          id="en-trx"
                          value={entryTrx}
                          onChange={(e) => setEntryTrx(e.target.value.toUpperCase())}
                          autoComplete="off"
                          style={{ textTransform: "uppercase" }}
                        />
                      </div>
                    </div>
                    {entryError && <p className="err mt-2">{entryError}</p>}
                    <Button
                      className="mt-3 bg-[#1b3a9b] font-extrabold hover:bg-[#142a75]"
                      onClick={submitEntry}
                    >
                      <Check className="h-4 w-4" /> {t(STR.admin.entrySubmit)}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="toolbar">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                <Input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t(STR.admin.searchPh)}
                  className="pl-9"
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as "all" | ApplicationStatus)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t(STR.admin.statusAll)} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t(STR.admin.statusAll)}</SelectItem>
                  <SelectItem value="pending">{t(STR.statusLabel.pending)}</SelectItem>
                  <SelectItem value="verifying">{t(STR.statusLabel.verifying)}</SelectItem>
                  <SelectItem value="approved">{t(STR.statusLabel.approved)}</SelectItem>
                  <SelectItem value="rejected">{t(STR.statusLabel.rejected)}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filtered.length === 0 ? (
              <p className="rounded-xl border bg-white p-6 text-center font-semibold text-neutral-600">
                {t(STR.admin.noResults)}
              </p>
            ) : (
              <div className="member-grid">
                {filtered.map((app) => (
                  <MemberCard
                    key={app.id}
                    app={app}
                    onVerify={onVerify}
                    onApprove={onApprove}
                    onReject={onReject}
                  />
                ))}
              </div>
            )}

            <p className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-3 text-center text-sm font-semibold text-amber-900">
              {t(STR.admin.trxNote)}
            </p>
          </>
        )}
      </div>
    </>
  );
}
