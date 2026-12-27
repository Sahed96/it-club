"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FaAward as BadgeCheck, FaCheck as Check, FaLock as Lock, FaSignInAlt as LogIn, FaPlus as Plus, FaSearch as Search, FaShieldAlt as ShieldCheck, FaTimes as X, FaUserPlus, FaEnvelope, FaMobileAlt, FaUser, FaFileCsv, FaFileExcel, FaFileArchive, FaTrashAlt, FaUserShield, FaUserMinus, FaChartPie, FaClipboardList, FaDownload, FaExclamationTriangle, FaSyncAlt, FaHourglassHalf, FaSearchPlus, FaCheckCircle, FaTimesCircle, FaIdCard, FaDatabase, FaImages, FaCalendarAlt, FaRegClock, FaSave } from "react-icons/fa";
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
import MoneyText from "@/components/money-text";
import ProfileHeader, { profileFromUser, type ProfileInfo } from "@/components/profile-header";
import {
  addAdmin,
  approveApplicationRemote,
  clearSeminar,
  digitsOnly,
  fetchAdmins,
  fetchApplications,
  fetchSeminar,
  formatSeminarDate,
  formatSeminarTime,
  friendlyError,
  getCurrentUser,
  isCurrentUserAdmin,
  removeAdmin,
  saveManualMemberRemote,
  saveSeminar,
  signInWithEmail,
  signOut,
  signUpWithEmail,
  subscribeApplications,
  updateApplicationRemote,
  type AdminEntry,
  type Application,
  type ApplicationStatus,
} from "@/lib/store";
import { STR, payMethodLabel, useLang } from "@/lib/i18n";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { SUBJECTS } from "@/lib/site";
import PasswordStrength from "@/components/password-strength";
import {
  isValidEmail,
  isValidMobile,
  isValidName,
  isValidTrxId,
  passwordStrength,
  sanitizeEmail,
  sanitizeMobile,
  sanitizeName,
  sanitizeText,
  sanitizeTrxId,
} from "@/lib/validation";
import { downloadCsv, downloadExcel, downloadZipWithPhotos } from "@/lib/admin-export";

export default function AdminPage() {
  const { lang, t, num } = useLang();
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [busy, setBusy] = useState(false);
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
  const [appsError, setAppsError] = useState("");
  const [appsLoaded, setAppsLoaded] = useState(false);
  const [section, setSection] = useState<"summary" | "apps" | "admins" | "download" | "deleted">("summary");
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
  // Soft-delete: schema has no deleted_at column yet, so deleted marks
  // live in localStorage (id -> ISO time) with a 30-day restore window.
  // TODO: move to a deleted_at column + RLS when schema is updated.
  const [deleted, setDeleted] = useState<Record<string, string>>({});
  useEffect(() => {
    try { setDeleted(JSON.parse(localStorage.getItem("itclub_deleted_apps") || "{}")); }
    catch { /* ignore */ }
  }, []);
  const [exporting, setExporting] = useState(false);
  // Admin management: allowlist by Gmail. Add from applicant search
  // (tick 'অ্যাডমিন করুন') or by typing a Gmail; remove with confirmation.
  const [admins, setAdmins] = useState<AdminEntry[]>([]);
  const [myEmail, setMyEmail] = useState("");
  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminSearch, setAdminSearch] = useState("");
  // Next seminar setting: date/time/topic shown on the home stat card.
  const [semDate, setSemDate] = useState("");
  const [semTime, setSemTime] = useState("");
  const [semTopic, setSemTopic] = useState("");
  const [semSaved, setSemSaved] = useState<{ date: string; time: string; topic: string } | null>(null);
  const [semBusy, setSemBusy] = useState(false);
  const [semError, setSemError] = useState("");
  const [confirmClearSeminar, setConfirmClearSeminar] = useState(false);
  useEffect(() => {
    if (!authed) return;
    let alive = true;
    fetchSeminar().then((s) => {
      if (!alive || !s) return;
      setSemSaved(s);
      setSemDate(s.date);
      setSemTime(s.time);
      setSemTopic(s.topic);
    }).catch(() => { /* setting card starts empty */ });
    return () => { alive = false; };
  }, [authed]);
  async function onSaveSeminar() {
    if (!semDate) { setSemError("সেমিনারের তারিখ বেছে নিন।"); return; }
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (semDate < today) { setSemError("এই তারিখটি অতীতের — সামনের তারিখ বেছে নিন।"); return; }
    setSemError("");
    setSemBusy(true);
    try {
      const info = { date: semDate, time: semTime, topic: semTopic.trim().slice(0, 80) };
      await saveSeminar(info);
      setSemSaved(info);
      setConfirmClearSeminar(false);
      toast.success("সেমিনারের তারিখ হোমপেজে বসানো হয়েছে।");
    } catch (err) {
      setSemError(friendlyError(err));
    } finally {
      setSemBusy(false);
    }
  }
  async function onClearSeminar() {
    setSemBusy(true);
    try {
      await clearSeminar();
      setSemSaved(null);
      setSemDate("");
      setSemTime("");
      setSemTopic("");
      setSemError("");
      setConfirmClearSeminar(false);
      toast.success("সেমিনারের তারিখ সরানো হয়েছে। হোমপেজে এখন “শীঘ্রই জানানো হবে” দেখাবে।");
    } catch (err) {
      setSemError(friendlyError(err));
    } finally {
      setSemBusy(false);
    }
  }
  const [confirmMakeAdmin, setConfirmMakeAdmin] = useState<Application | null>(null);
  const [confirmRemoveAdmin, setConfirmRemoveAdmin] = useState<string | null>(null);
  const refreshAdmins = useCallback(async () => {
    try {
      const [list, user] = await Promise.all([fetchAdmins(), getCurrentUser()]);
      setAdmins(list);
      setMyEmail((user?.email ?? "").toLowerCase());
      setProfile(profileFromUser(user));
    } catch (err) { toast.error(friendlyError(err)); }
  }, []);
  useEffect(() => { if (authed) void refreshAdmins(); }, [authed, refreshAdmins]);
  const adminEmails = useMemo(() => new Set(admins.map((a) => a.email.toLowerCase())), [admins]);
  async function onAddAdmin(email: string) {
    const clean = email.trim().toLowerCase();
    if (!isValidEmail(clean)) { toast.error("সঠিক Gmail ঠিকানা লিখুন।"); return; }
    setAdminBusy(true);
    try {
      await addAdmin(clean);
      toast.success(`${clean} এখন অ্যাডমিন।`);
      setNewAdminEmail("");
      setConfirmMakeAdmin(null);
      await refreshAdmins();
    } catch (err) { toast.error(friendlyError(err)); }
    finally { setAdminBusy(false); }
  }
  async function onRemoveAdmin(email: string) {
    setAdminBusy(true);
    try {
      await removeAdmin(email);
      toast.success(`${email} অ্যাডমিন থেকে সরানো হয়েছে।`);
      setConfirmRemoveAdmin(null);
      await refreshAdmins();
    } catch (err) { toast.error(friendlyError(err)); }
    finally { setAdminBusy(false); }
  }
  const adminCandidates = useMemo(() => {
    const q = adminSearch.trim();
    if (!q) return [];
    const qLower = q.toLowerCase();
    const qDigits = digitsOnly(q);
    const seen = new Set<string>();
    return apps.filter((a) => {
      if (!a.email || seen.has(a.email.toLowerCase())) return false;
      const hit = a.name.includes(q) || a.email.toLowerCase().includes(qLower) ||
        (qDigits && digitsOnly(a.mobile).includes(qDigits));
      if (hit) seen.add(a.email.toLowerCase());
      return hit;
    }).slice(0, 8);
  }, [apps, adminSearch]);
  function persistDeleted(next: Record<string, string>) {
    setDeleted(next);
    try { localStorage.setItem("itclub_deleted_apps", JSON.stringify(next)); } catch {}
  }
  function onDeleteApp(id: string) {
    persistDeleted({ ...deleted, [id]: new Date().toISOString() });
    toast.success("মুছে ফেলা হয়েছে। ৩০ দিনের মধ্যে ফিরিয়ে আনা যাবে।");
  }
  function onRestoreApp(id: string) {
    const next = { ...deleted }; delete next[id]; persistDeleted(next);
    toast.success("আবেদন ফিরিয়ে আনা হয়েছে।");
  }
  function onEditApp(id: string, patch: Partial<Application>) {
    return runAction(async () => {
      await updateApplicationRemote(id, patch);
      toast.success("তথ্য আপডেট হয়েছে।");
    });
  }
  async function onExport(kind: "csv" | "excel" | "zip") {
    const list = apps.filter((a) => !deleted[a.id]);
    if (!list.length) { toast.error("ডাউনলোড করার মতো তথ্য নেই।"); return; }
    setExporting(true);
    try {
      if (kind === "csv") downloadCsv(list);
      else if (kind === "excel") downloadExcel(list);
      else await downloadZipWithPhotos(list);
      toast.success("ডাউনলোড শুরু হয়েছে।");
    } catch (err) { toast.error(friendlyError(err)); }
    finally { setExporting(false); }
  }

  const refreshSeq = useMemo(() => ({ current: 0 }), []);
  const refresh = useCallback(async () => {
    const seq = ++refreshSeq.current;
    try {
      const list = await fetchApplications();
      if (seq !== refreshSeq.current) return; // newer refresh won
      setApps(list);
      setAppsError("");
      setAppsLoaded(true);
    } catch (err) {
      if (seq !== refreshSeq.current) return;
      // Show the error in the dashboard itself — never fake empty 0 counts.
      setAppsError(friendlyError(err));
      setAppsLoaded(true);
    }
  }, [refreshSeq]);
  // Realtime for EVERY login path (form login included — previously
  // only the already-signed-in-on-load path subscribed, so a fresh
  // login never saw new applications without a manual refresh).
  useEffect(() => {
    if (!authed) return;
    return subscribeApplications(() => void refresh());
  }, [authed, refresh]);

  // Session check: allowlisted admin -> dashboard (live list via
  // realtime); signed-in applicant -> own dashboard (/status).
  useEffect(() => {
    let alive = true;
    (async () => {
      let redirecting = false;
      try {
        const user = await getCurrentUser();
        if (!alive) return;
        if (user) {
          if (await isCurrentUserAdmin()) {
            if (!alive) return;
            setProfile(profileFromUser(user));
            setAuthed(true);
            await refresh();
          } else {
            redirecting = true;
            router.replace("/status");
            return;
          }
        }
      } catch {
        /* stay on the login form */
      } finally {
        if (alive && !redirecting) setCheckingAuth(false);
      }
    })();
    // Login (email or Google return) while on this page: go straight
    // to the right dashboard without showing the form again.
    let authSub: { unsubscribe: () => void } | undefined;
    if (isSupabaseConfigured) {
      const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
        if (!alive || !session?.user) return;
        if (event !== "SIGNED_IN" && event !== "INITIAL_SESSION") return;
        // Defer out of the auth callback: Supabase calls inside it can
        // deadlock on the auth lock with the shared browser client.
        setTimeout(() => void (async () => {
          if (await isCurrentUserAdmin()) {
            if (!alive) return;
            setProfile(profileFromUser(session.user));
            setAuthed(true);
            setCheckingAuth(false);
            await refresh();
          } else {
            router.replace("/status");
          }
        })(), 0);
      });
      authSub = data.subscription;
    }
    return () => {
      alive = false;
      authSub?.unsubscribe();
    };
  }, [refresh, router]);

  async function login() {
    if (!isValidEmail(email)) {
      setLoginError("সঠিক ইমেইল ঠিকানা লিখুন।");
      return;
    }
    if (!password) {
      setLoginError("পাসওয়ার্ড লিখুন।");
      return;
    }
    setBusy(true);
    try {
      const user = await signInWithEmail(email.trim(), password);
      void user;
      setLoginError("");
      if (await isCurrentUserAdmin()) {
        setProfile(profileFromUser(user));
        setAuthed(true);
        await refresh();
        toast.success(t(STR.admin.loginOk));
      } else {
        toast.success("লগইন হয়েছে। আপনার আবেদনের স্ট্যাটাস দেখুন।");
        router.push("/status");
      }
    } catch (err) {
      setLoginError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function register() {
    if (!isValidName(regName)) return setRegError("আপনার পুরো নাম লিখুন।");
    if (!isValidEmail(regEmail))
      return setRegError("সঠিক ইমেইল ঠিকানা লিখুন।");
    if (!isValidMobile(regPhone))
      return setRegError("সঠিক ১১ অঙ্কের মোবাইল নম্বর লিখুন (01XXXXXXXXX)।");
    if (!passwordStrength(regPass).acceptable)
      return setRegError("পাসওয়ার্ড শক্তিশালী করুন: কমপক্ষে ৮ অক্ষর, অক্ষর ও সংখ্যা মিলিয়ে দিন। নিচের পয়েন্টগুলো দেখুন।");
    if (regPass !== regPass2) return setRegError("দুইবার দেওয়া পাসওয়ার্ড মিলছে না।");
    setRegError("");
    setBusy(true);
    try {
      const { session } = await signUpWithEmail(regEmail.trim(), regPass, {
        name: regName.trim(),
        phone: digitsOnly(regPhone),
      });
      if (session) {
        toast.success("রেজিস্ট্রেশন হয়েছে। এখন আবেদন করুন।");
        router.push("/apply");
      } else {
        toast.success(
          "রেজিস্ট্রেশন হয়েছে। আপনার ইমেইলে পাঠানো লিংকে ক্লিক করে অ্যাকাউন্ট যাচাই করুন, তারপর লগইন করুন।",
        );
        setEmail(regEmail.trim());
        setMode("login");
      }
    } catch (err) {
      setRegError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await signOut();
    setProfile(null);
    setAuthed(false);
    setApps([]);
    setAdmins([]);
    setMyEmail("");
  }

  async function runAction(fn: () => Promise<void>): Promise<boolean> {
    try {
      await fn();
      await refresh();
      return true;
    } catch (err) {
      toast.error(friendlyError(err));
      return false;
    }
  }

  function onVerify(id: string) {
    void runAction(async () => {
      await updateApplicationRemote(id, { status: "verifying", paymentStatus: "যাচাই চলছে" });
      toast.info(t(STR.admin.verifying));
    });
  }

  function onApprove(id: string) {
    void runAction(async () => {
      const memberNo = await approveApplicationRemote(id);
      toast.success(`${t(STR.admin.approved)} ${memberNo}`);
    });
  }

  function onReject(id: string) {
    void runAction(async () => {
      await updateApplicationRemote(id, { status: "rejected", paymentStatus: "rejected" });
      toast.error(t(STR.admin.rejected));
    });
  }

  function onConfirmCancel(id: string) {
    void runAction(async () => {
      await updateApplicationRemote(id, { status: "rejected", cancelRequested: false });
      toast.success(t(STR.admin.cancelDone));
    });
  }

  function onDismissCancel(id: string) {
    void runAction(async () => {
      await updateApplicationRemote(id, { cancelRequested: false });
      toast.info(t(STR.admin.cancelDismissed));
    });
  }

  async function submitEntry() {
    const mobile = digitsOnly(entryMobile);
    if (!isValidName(entryName) || !isValidMobile(mobile) || !entrySubject ||
        (entryTrx && !isValidTrxId(entryTrx))) {
      setEntryError(t(STR.admin.entryError));
      return;
    }
    setBusy(true);
    try {
      const app = await saveManualMemberRemote({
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
      await refresh();
      toast.success(`${t(STR.admin.entrySuccess)} ${app.memberNo}`);
    } catch (err) {
      setEntryError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  const counts = useMemo(() => {
    const live = apps.filter((a) => !deleted[a.id]);
    const c = { total: live.length, pending: 0, verifying: 0, approved: 0, rejected: 0 };
    for (const a of live) c[a.status] += 1;
    return c;
  }, [apps, deleted]);

  // Database usage estimate from loaded rows (exact bytes live in the
  // Supabase dashboard; this gives the admin a live at-a-glance view).
  const dbUsage = useMemo(() => {
    const rowBytes = apps.reduce((sum, a) => sum + new Blob([JSON.stringify(a)]).size, 0);
    const photoCount = apps.reduce((sum, a) => sum + Object.values(a.photos).filter(Boolean).length, 0);
    // Uploads are compressed to max 800px JPEG before storage.
    const photoBytes = photoCount * 150 * 1024;
    const lastActivity = apps.reduce((latest, a) => a.createdAt > latest ? a.createdAt : latest, "");
    return { rowBytes, photoCount, photoBytes, lastActivity };
  }, [apps]);

  const cancelRequests = useMemo(
    () => apps.filter((a) => a.cancelRequested),
    [apps],
  );

  const deletedCount = apps.filter((a) => deleted[a.id]).length;
  const filtered = useMemo(() => {
    const q = query.trim();
    let list = apps.filter((a) => section === "deleted" ? Boolean(deleted[a.id]) : !deleted[a.id]);
    if (statusFilter !== "all") list = list.filter((a) => a.status === statusFilter);
    if (!q) return list;
    // Search by name, application ID, mobile (Bengali or Latin digits)
    // or TrxID — so an applicant who lost the ID can be found by mobile.
    const qLower = q.toLowerCase();
    const qDigits = digitsOnly(q);
    return list.filter(
      (a) =>
        a.id.toLowerCase().includes(qLower) ||
        a.name.includes(q) ||
        (qDigits && digitsOnly(a.mobile).includes(qDigits)) ||
        a.trxId.toLowerCase().includes(qLower),
    );
  }, [apps, query, statusFilter, deleted, section]);

  return (
    <>
      {!authed && (
        <div className="page-title">
          {/* Heading follows the active tab: register tab must not
              still say Login at the top of the page. */}
          <div className="bn">{mode === "login" ? "লগইন" : "রেজিস্ট্রেশন"}</div>
          <div className="en">{mode === "login" ? "Login" : "Registration"}</div>
          <div className="established">
            {mode === "login"
              ? "স্বাগতম! লগইন করে আপনার ড্যাশবোর্ডে যান"
              : "নতুন অ্যাকাউন্ট খুলে সদস্যপদের আবেদন করুন"}
          </div>
        </div>
      )}

      <div className="dash-wrap">
        {checkingAuth && !authed ? (
          <p className="py-10 text-center font-bold text-neutral-600">অপেক্ষা করুন…</p>
        ) : !authed ? (
          <LoginSplit
            variant={mode}
            artLabel={mode === "login" ? "লগইন করুন" : "রেজিস্ট্রেশন করুন"}
            caption={mode === "login" ? t(STR.login.adminSide) : t(STR.login.registerSide)}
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
            {checkingAuth ? (
              <p className="py-6 text-center font-bold text-neutral-600">অপেক্ষা করুন…</p>
            ) : (
              <>
            <div className="auth-toggle" role="group" aria-label="লগইন বা রেজিস্ট্রেশন">
              <button type="button" aria-pressed={mode === "login"} onClick={() => setMode("login")}>
                <span className="icon-badge"><LogIn /></span> লগইন
              </button>
              <button type="button" aria-pressed={mode === "register"} onClick={() => setMode("register")}>
                <span className="icon-badge"><FaUserPlus /></span> রেজিস্ট্রেশন
              </button>
            </div>
            {mode === "login" ? (
              <div className="auth-panel space-y-6" key="login">
                <div className="auth-field">
                  <Label htmlFor="ad-email">ইমেইল</Label>
                  <Input id="ad-email" value={email} onChange={(e) => setEmail(sanitizeEmail(e.target.value))}
                    placeholder="example@mail.com" type="email" inputMode="email" autoComplete="email" maxLength={254} />
                </div>
                <div className="auth-field">
                  <Label htmlFor="ad-pass">{t(STR.admin.passLabel)}</Label>
                  <Input id="ad-pass" type="password" value={password}
                    onChange={(e) => setPassword(e.target.value.slice(0, 72))} placeholder="••••••••" maxLength={72}
                    autoComplete="current-password"
                    onKeyDown={(e) => { if (e.key === "Enter") login(); }} />
                </div>
                {loginError && <p className="err">{loginError}</p>}
                <Button className="auth-submit-btn h-14 w-full rounded-[14px] bg-[#1b3a9b] text-[18px] font-extrabold shadow-[0_10px_24px_rgba(27,58,155,.28)] hover:bg-[#142a75]" onClick={login} disabled={busy}>
                  <LogIn className="h-5 w-5" /> {busy ? "অপেক্ষা করুন…" : t(STR.admin.loginBtn)}
                </Button>
                <p className="text-center text-[15px] font-semibold text-neutral-600">
                  অ্যাকাউন্ট নেই?{" "}
                  <button type="button" className="auth-switch-link font-extrabold text-[#1b3a9b] hover:underline" onClick={() => setMode("register")}>
                    রেজিস্ট্রেশন করুন
                  </button>
                </p>
              </div>
            ) : (
              <div className="auth-panel space-y-6" key="register">
                <div className="auth-field">
                  <Label htmlFor="rg-name"><FaUser className="h-4 w-4 text-[#1b3a9b]" /> নাম *</Label>
                  <Input id="rg-name" value={regName} onChange={(e) => setRegName(sanitizeName(e.target.value))}
                    placeholder="আপনার পুরো নাম" autoComplete="name" maxLength={80} />
                </div>
                <div className="auth-field">
                  <Label htmlFor="rg-email"><FaEnvelope className="h-4 w-4 text-[#1b3a9b]" /> ইমেইল *</Label>
                  <Input id="rg-email" type="email" value={regEmail} onChange={(e) => setRegEmail(sanitizeEmail(e.target.value))}
                    placeholder="example@mail.com" autoComplete="email" inputMode="email" maxLength={254} />
                </div>
                <div className="auth-field">
                  <Label htmlFor="rg-phone"><FaMobileAlt className="h-4 w-4 text-[#1b3a9b]" /> ফোন নম্বর *</Label>
                  <Input id="rg-phone" type="tel" inputMode="tel" value={regPhone}
                    onChange={(e) => setRegPhone(sanitizeMobile(e.target.value))} placeholder="01XXXXXXXXX" autoComplete="tel" maxLength={11} />
                  {regPhone && <p className="hint">{num(regPhone.length)}/১১ অঙ্ক{isValidMobile(regPhone) ? " — ঠিক আছে" : ""}</p>}
                </div>
                <div className="auth-field">
                  <Label htmlFor="rg-pass"><Lock className="h-4 w-4 text-[#1b3a9b]" /> পাসওয়ার্ড *</Label>
                  <Input id="rg-pass" type="password" value={regPass} onChange={(e) => setRegPass(e.target.value.slice(0, 72))}
                    placeholder="কমপক্ষে ৮ অক্ষর, অক্ষর ও সংখ্যা মিলিয়ে" autoComplete="new-password" maxLength={72} />
                  <PasswordStrength password={regPass} />
                </div>
                <div className="auth-field">
                  <Label htmlFor="rg-pass2"><Lock className="h-4 w-4 text-[#1b3a9b]" /> আবার পাসওয়ার্ড *</Label>
                  <Input id="rg-pass2" type="password" value={regPass2} onChange={(e) => setRegPass2(e.target.value.slice(0, 72))}
                    placeholder="পাসওয়ার্ড আবার লিখুন" autoComplete="new-password" maxLength={72}
                    aria-invalid={Boolean(regPass2 && regPass !== regPass2)}
                    onKeyDown={(e) => { if (e.key === "Enter") register(); }} />
                  {regPass2 && (
                    <p className={regPass === regPass2 ? "hint pw-match-ok" : "err"}>
                      {regPass === regPass2 ? "পাসওয়ার্ড মিলেছে" : "দুইবার দেওয়া পাসওয়ার্ড মিলছে না"}
                    </p>
                  )}
                </div>
                {regError && <p className="err">{regError}</p>}
                <Button className="auth-submit-btn h-14 w-full rounded-[14px] bg-[#1b3a9b] text-[18px] font-extrabold shadow-[0_10px_24px_rgba(27,58,155,.28)] hover:bg-[#142a75]" onClick={register} disabled={busy}>
                  <FaUserPlus className="h-5 w-5" /> {busy ? "অপেক্ষা করুন…" : "রেজিস্ট্রেশন করুন"}
                </Button>
                <p className="text-center text-[15px] font-semibold text-neutral-600">
                  অ্যাকাউন্ট আছে?{" "}
                  <button type="button" className="auth-switch-link font-extrabold text-[#1b3a9b] hover:underline" onClick={() => setMode("login")}>
                    লগইন করুন
                  </button>
                </p>
              </div>
            )}
              </>
            )}
            <GoogleButton context={t(STR.admin.googleContext)} redirectPath="/admin" />
          </LoginSplit>
        ) : (
          <>
          {profile && (
            <div className="admin-profile">
              <ProfileHeader profile={profile} onLogout={logout}
                statusLine="আপনি অ্যাডমিন হিসেবে লগইন করা আছেন" />
            </div>
          )}
          <div className="admin-shell">
            <aside className="admin-sidebar" aria-label="অ্যাডমিন মেনু">
              <p className="admin-sidebar-title"><span className="icon-badge icon-badge--light"><FaUserShield /></span> অ্যাডমিন ড্যাশবোর্ড</p>
              <nav className="admin-nav">
                {([
                  { key: "summary", label: "সারসংক্ষেপ", icon: FaChartPie },
                  { key: "apps", label: "আবেদন তালিকা", icon: FaClipboardList, badge: appsLoaded && !appsError ? counts.total - deletedCount : undefined },
                  { key: "admins", label: "অ্যাডমিন ব্যবস্থাপনা", icon: FaUserShield },
                  { key: "download", label: "ডাউনলোড", icon: FaDownload },
                  { key: "deleted", label: "মুছে ফেলা", icon: FaTrashAlt, badge: deletedCount || undefined },
                ] as const).map((item) => (
                  <button key={item.key} type="button" aria-pressed={section === item.key}
                    className={`admin-nav-btn admin-nav-btn--${item.key}${section === item.key ? " active" : ""}`}
                    onClick={() => setSection(item.key)}>
                    <span className="icon-badge"><item.icon /></span>
                    <span className="admin-nav-label">{item.label}</span>
                    {"badge" in item && item.badge !== undefined && (
                      <span className={`admin-nav-count admin-nav-count--${item.key}`}>{num(item.badge)}</span>
                    )}
                  </button>
                ))}
              </nav>
            </aside>

            <div className="admin-main">
            <div className="admin-welcome mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-bold text-neutral-700">
                {appsError
                  ? "স্বাগতম, অ্যাডমিন"
                  : !appsLoaded
                    ? "স্বাগতম, অ্যাডমিন — আবেদন লোড হচ্ছে…"
                    : <>{t(STR.admin.welcome)} {num(counts.total)}{lang === "bn" ? "টি" : ""}</>}
              </p>
            </div>

            {appsError && (
              <div className="admin-error" role="alert">
                <span className="icon-badge admin-error-badge"><FaExclamationTriangle /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-red-800">আবেদনের তথ্য লোড করা যায়নি</p>
                  <p className="mt-1 font-semibold text-red-700">{appsError}</p>
                  <p className="mt-1 text-sm font-semibold text-red-700">তথ্য না আসায় সংখ্যা দেখানো হচ্ছে না — আবার চেষ্টা করুন।</p>
                </div>
                <Button className="min-h-[52px] bg-red-700 px-6 font-extrabold hover:bg-red-800" onClick={() => void refresh()}>
                  <FaSyncAlt className="h-4 w-4" /> আবার চেষ্টা করুন
                </Button>
              </div>
            )}

            {section === "summary" && (<>
            <div className="stat-grid">
              <div className="stat-card">
                <span className="icon-badge icon-badge--light stat-icon"><FaClipboardList /></span><div className="n">{appsError || !appsLoaded ? "—" : num(counts.total)}</div>
                <div className="l">{t(STR.admin.countTotal)}</div>
              </div>
              <div className="stat-card">
                <span className="icon-badge icon-badge--light stat-icon"><FaIdCard /></span><div className="n">{appsError || !appsLoaded ? "—" : num(apps.filter((a) => a.status === "approved" && a.memberNo).length)}</div>
                <div className="l">{t(STR.admin.countMembers)}</div>
              </div>
              <div className="stat-card">
                <span className="icon-badge icon-badge--light stat-icon"><FaHourglassHalf /></span><div className="n">{appsError || !appsLoaded ? "—" : num(counts.pending)}</div>
                <div className="l">{t(STR.admin.countPending)}</div>
              </div>
              <div className="stat-card">
                <span className="icon-badge icon-badge--light stat-icon"><FaSearchPlus /></span><div className="n">{appsError || !appsLoaded ? "—" : num(counts.verifying)}</div>
                <div className="l">{t(STR.admin.countVerifying)}</div>
              </div>
              <div className="stat-card">
                <span className="icon-badge icon-badge--light stat-icon"><FaCheckCircle /></span><div className="n">{appsError || !appsLoaded ? "—" : num(counts.approved)}</div>
                <div className="l">{t(STR.admin.countApproved)}</div>
              </div>
              <div className="stat-card">
                <span className="icon-badge icon-badge--light stat-icon"><FaTimesCircle /></span><div className="n">{appsError || !appsLoaded ? "—" : num(counts.rejected)}</div>
                <div className="l">{t(STR.admin.countRejected)}</div>
              </div>
            </div>

            <Card className="db-usage-card">
              <CardContent className="pt-4">
                <h3 className="db-usage-title"><FaDatabase /> ডাটাবেজের অবস্থা</h3>
                <div className="db-usage-grid">
                  <div className="db-usage-item">
                    <div className="db-usage-head"><span><FaClipboardList /> আবেদনের তথ্য</span><strong>{appsLoaded ? `${num(apps.length)}টি আবেদন` : "—"}</strong></div>
                    <div className="db-usage-bar"><span style={{ width: `${Math.max(1, Math.min(100, dbUsage.rowBytes / (500*1024*1024) * 100))}%` }} /></div>
                    <p>আনুমানিক {(dbUsage.rowBytes/1024).toFixed(0)} KB / ফ্রি সীমা ৫০০ MB</p>
                  </div>
                  <div className="db-usage-item">
                    <div className="db-usage-head"><span><FaImages /> ছবি ও কাগজপত্র</span><strong>{appsLoaded ? `${num(dbUsage.photoCount)}টি ফাইল` : "—"}</strong></div>
                    <div className="db-usage-bar db-usage-bar--green"><span style={{ width: `${Math.max(1, Math.min(100, dbUsage.photoBytes / (1024*1024*1024) * 100))}%` }} /></div>
                    <p>আনুমানিক {(dbUsage.photoBytes/(1024*1024)).toFixed(1)} MB / ফ্রি সীমা ১ GB</p>
                  </div>
                  <div className="db-usage-item">
                    <div className="db-usage-head"><span><FaUserShield /> অ্যাডমিন</span><strong>{num(admins.length)} জন</strong></div>
                    <p className="db-usage-note">সর্বশেষ আবেদন: {dbUsage.lastActivity ? new Date(dbUsage.lastActivity).toLocaleDateString("bn-BD") : "এখনো নেই"}</p>
                    <p className="db-usage-note">ডাটাবেজ সচল রাখতে নিয়মিত স্বয়ংক্রিয় চেক চালু রাখা হয়েছে, যাতে ব্যবহার না হলেও বন্ধ (pause) না হয়।</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="seminar-card">
              <CardContent className="pt-4">
                <h3 className="seminar-title"><FaCalendarAlt /> পরবর্তী সেমিনার</h3>
                <p className="seminar-note">
                  এখানে তারিখ বসালে হোমপেজের “পরবর্তী সেমিনার” কার্ডে সবাই দেখতে পাবে।
                  তারিখ না থাকলে বা তারিখ পেরিয়ে গেলে কার্ডে “শীঘ্রই জানানো হবে” দেখাবে।
                </p>
                <div className="seminar-form">
                  <div className="seminar-field">
                    <Label htmlFor="sem-date"><FaCalendarAlt /> তারিখ *</Label>
                    <Input id="sem-date" type="date" value={semDate}
                      onChange={(e) => setSemDate(e.target.value)} />
                  </div>
                  <div className="seminar-field">
                    <Label htmlFor="sem-time"><FaRegClock /> সময় (ঐচ্ছিক)</Label>
                    <Input id="sem-time" type="time" value={semTime}
                      onChange={(e) => setSemTime(e.target.value)} />
                  </div>
                  <div className="seminar-field">
                    <Label htmlFor="sem-topic">বিষয় (ঐচ্ছিক)</Label>
                    <Input id="sem-topic" value={semTopic}
                      onChange={(e) => setSemTopic(sanitizeText(e.target.value, 80))}
                      placeholder="যেমন: AI ও ফ্রিল্যান্সিং পরিচিতি" maxLength={80} />
                  </div>
                </div>
                {semDate && (
                  <p className="seminar-preview">
                    হোমপেজে দেখাবে: <strong>{formatSeminarDate(semDate)}</strong>
                    {semTime ? <> • {formatSeminarTime(semTime)}</> : null}
                    {semTopic.trim() ? <> • {semTopic.trim()}</> : null}
                  </p>
                )}
                {semError && <p className="err seminar-error">{semError}</p>}
                <div className="seminar-actions">
                  <Button className="seminar-save-btn" disabled={semBusy} onClick={() => void onSaveSeminar()}>
                    <FaSave className="h-4 w-4" /> {semBusy ? "অপেক্ষা করুন…" : "তারিখ বসান"}
                  </Button>
                  {semSaved && (confirmClearSeminar ? (
                    <>
                      <span className="seminar-confirm-text">সত্যি তারিখ সরাবেন?</span>
                      <Button variant="destructive" className="seminar-clear-btn" disabled={semBusy}
                        onClick={() => void onClearSeminar()}>
                        <Check className="h-4 w-4" /> হ্যাঁ, সরান
                      </Button>
                      <Button variant="outline" className="seminar-clear-btn" disabled={semBusy}
                        onClick={() => setConfirmClearSeminar(false)}>
                        <X className="h-4 w-4" /> বাতিল
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline" className="seminar-clear-btn" disabled={semBusy}
                      onClick={() => setConfirmClearSeminar(true)}>
                      <X className="h-4 w-4" /> তারিখ সরান
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            </>)}

            {section === "admins" && (
            <>
            {/* Admin management — allowlist by Gmail, no passwords collected. */}
            <Card className="mb-4">
              <CardContent className="pt-4">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <FaUserShield className="h-5 w-5 text-[#1b3a9b]" /> অ্যাডমিন ব্যবস্থাপনা
                </h3>
                <p className="mt-1 text-sm font-semibold text-neutral-600">
                  যিনি অ্যাডমিন হবেন তিনি নিজের Gmail দিয়ে রেজিস্ট্রেশন/লগইন করবেন। এখানে তার Gmail যোগ করলেই তিনি অ্যাডমিন ড্যাশবোর্ড পাবেন। পাসওয়ার্ড নেওয়ার দরকার নেই।
                </p>

                <div className="mt-4 space-y-2">
                  {admins.length === 0 ? (
                    <p className="rounded-xl border bg-white p-4 text-center font-semibold text-neutral-600">অ্যাডমিন তালিকা লোড হচ্ছে…</p>
                  ) : admins.map((a) => {
                    const isMe = a.email.toLowerCase() === myEmail;
                    return (
                      <div key={a.email} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-5">
                        <FaUserShield className="h-5 w-5 shrink-0 text-[#009444]" />
                        <div className="min-w-0 flex-1">
                          <p className="break-all font-bold">{a.email}{isMe ? " (আপনি)" : ""}</p>
                        </div>
                        {confirmRemoveAdmin === a.email ? (
                          <>
                            <span className="font-bold text-red-700">সত্যি সরাবেন?</span>
                            <Button size="sm" variant="destructive" disabled={adminBusy} onClick={() => void onRemoveAdmin(a.email)}>
                              <Check className="h-4 w-4" /> হ্যাঁ, সরান
                            </Button>
                            <Button size="sm" variant="outline" disabled={adminBusy} onClick={() => setConfirmRemoveAdmin(null)}>
                              <X className="h-4 w-4" /> বাতিল
                            </Button>
                          </>
                        ) : (
                          <Button size="sm" variant="outline" disabled={isMe || adminBusy}
                            title={isMe ? "নিজেকে সরানো যাবে না" : undefined}
                            onClick={() => setConfirmRemoveAdmin(a.email)}>
                            <FaUserMinus className="h-4 w-4" /> সরান
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5">
                  <Label htmlFor="adm-search">আবেদনকারী খুঁজুন (নাম / মোবাইল / Gmail)</Label>
                  <div className="admin-candidate-search relative mt-1">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                    <Input id="adm-search" value={adminSearch} onChange={(e) => setAdminSearch(sanitizeText(e.target.value, 80))}
                      placeholder="নাম, মোবাইল নম্বর বা Gmail লিখুন" className="pl-12" maxLength={80} autoComplete="off" />
                  </div>
                  {adminSearch.trim() && adminCandidates.length === 0 && (
                    <p className="mt-2 text-sm font-semibold text-neutral-600">এই খোঁজে কোনো আবেদনকারী পাওয়া যায়নি।</p>
                  )}
                  <div className="mt-3 space-y-2">
                    {adminCandidates.map((a) => {
                      const already = adminEmails.has(a.email.toLowerCase());
                      return (
                        <div key={a.id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-5">
                          <div className="min-w-0 flex-1">
                            <p className="font-bold">{a.name}</p>
                            <p className="break-all text-sm font-semibold text-neutral-600">{a.email} • {num(a.mobile)}</p>
                          </div>
                          {already ? (
                            <span className="rounded-full bg-[#e8f5e9] px-4 py-2 font-extrabold text-[#007a38]">ইতিমধ্যে অ্যাডমিন</span>
                          ) : confirmMakeAdmin?.id === a.id ? (
                            <>
                              <span className="font-bold text-[#1b3a9b]">আপনি কি সত্যি ইনাকে অ্যাডমিন করতে চান?</span>
                              <Button size="sm" className="bg-[#009444] font-extrabold hover:bg-[#007a38]" disabled={adminBusy}
                                onClick={() => void onAddAdmin(a.email)}>
                                <Check className="h-4 w-4" /> হ্যাঁ, অ্যাডমিন করুন
                              </Button>
                              <Button size="sm" variant="outline" disabled={adminBusy} onClick={() => setConfirmMakeAdmin(null)}>
                                <X className="h-4 w-4" /> বাতিল
                              </Button>
                            </>
                          ) : (
                            <Button size="sm" variant="outline" disabled={adminBusy} onClick={() => setConfirmMakeAdmin(a)}>
                              <Check className="h-4 w-4" /> অ্যাডমিন করুন
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="admin-add-row mt-5 flex flex-wrap items-end gap-3">
                  <div className="min-w-[240px] flex-1">
                    <Label htmlFor="adm-email">অথবা সরাসরি Gmail বসিয়ে অ্যাডমিন যোগ করুন</Label>
                    <Input id="adm-email" type="email" value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(sanitizeEmail(e.target.value))}
                      placeholder="example@gmail.com" autoComplete="off" className="mt-1" maxLength={254} inputMode="email"
                      onKeyDown={(e) => { if (e.key === "Enter") void onAddAdmin(newAdminEmail); }} />
                  </div>
                  <Button className="min-h-[56px] bg-[#1b3a9b] px-7 font-extrabold hover:bg-[#142a75]"
                    disabled={adminBusy} onClick={() => void onAddAdmin(newAdminEmail)}>
                    <FaUserPlus className="h-4 w-4" /> {adminBusy ? "অপেক্ষা করুন…" : "অ্যাডমিন যোগ করুন"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            </>
            )}

            {section === "summary" && (<>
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
                        className="flex flex-wrap items-center gap-2 rounded-2xl border bg-white p-5"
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

            </>)}

            {section === "apps" && (<>
            {/* Manual member entry — for members who submitted offline. */}
            <Card className="mb-4">
              <CardContent className="pt-4">
                <div className="admin-entry-head flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold">{t(STR.admin.entryTitle)}</h3>
                  <Button
                    variant={entryOpen ? "outline" : "default"}
                    className={entryOpen ? "admin-entry-btn" : "admin-entry-btn bg-[#1b3a9b] hover:bg-[#142a75]"}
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
                    <div className="form-pair-grid grid gap-6 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="en-name">{t(STR.admin.entryName)} *</Label>
                        <Input
                          id="en-name"
                          value={entryName}
                          onChange={(e) => setEntryName(sanitizeName(e.target.value))}
                          placeholder="সদস্যের পুরো নাম লিখুন" maxLength={80}
                        />
                      </div>
                      <div>
                        <Label htmlFor="en-father">{t(STR.admin.entryFather)}</Label>
                        <Input
                          id="en-father"
                          value={entryFather}
                          onChange={(e) => setEntryFather(sanitizeName(e.target.value))}
                          placeholder="পিতার পুরো নাম লিখুন" maxLength={80}
                        />
                      </div>
                      <div>
                        <Label htmlFor="en-mobile">{t(STR.admin.entryMobile)} *</Label>
                        <Input
                          id="en-mobile"
                          type="tel"
                          inputMode="tel"
                          value={entryMobile}
                          onChange={(e) => setEntryMobile(sanitizeMobile(e.target.value))}
                          placeholder="01XXXXXXXXX" maxLength={11}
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
                          onChange={(e) => setEntrySchool(sanitizeText(e.target.value, 120))}
                          placeholder="স্কুল / কলেজ / প্রতিষ্ঠানের নাম" maxLength={120}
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
                          onChange={(e) => setEntryTrx(sanitizeTrxId(e.target.value))}
                          autoComplete="off"
                          placeholder="যেমন: 9HX7K2M4PQ" maxLength={15}
                          style={{ textTransform: "uppercase" }}
                        />
                      </div>
                    </div>
                    {entryError && <p className="err mt-2">{entryError}</p>}
                    <Button
                      className="mt-3 bg-[#1b3a9b] font-extrabold hover:bg-[#142a75]"
                      onClick={submitEntry}
                      disabled={busy}
                    >
                      <Check className="h-4 w-4" /> {t(STR.admin.entrySubmit)}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            </>)}

            {section === "download" && (
              <Card className="admin-download-card"><CardContent className="pt-4">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <span className="icon-badge icon-badge--light"><FaDownload /></span> তথ্য ডাউনলোড
                </h3>
                <p className="admin-download-note">সব আবেদনকারীর তথ্য CSV বা Excel-এ, আর ছবিসহ পুরো তথ্য ZIP ফাইলে ডাউনলোড করুন।</p>
                <div className="admin-export-bar">
                  <Button variant="outline" className="export-btn export-btn--csv" disabled={exporting} onClick={() => void onExport("csv")}>
                    <FaFileCsv className="h-4 w-4" /> CSV ডাউনলোড
                  </Button>
                  <Button variant="outline" className="export-btn export-btn--excel" disabled={exporting} onClick={() => void onExport("excel")}>
                    <FaFileExcel className="h-4 w-4" /> Excel ডাউনলোড
                  </Button>
                  <Button variant="outline" className="export-btn export-btn--zip" disabled={exporting} onClick={() => void onExport("zip")}>
                    <FaFileArchive className="h-4 w-4" /> {exporting ? "তৈরি হচ্ছে…" : "ZIP (ছবিসহ)"}
                  </Button>
                </div>
              </CardContent></Card>
            )}

            {(section === "apps" || section === "deleted") && (<>
              {section === "deleted" && (
                <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-800">
                  মুছে ফেলা আবেদন এখানে থাকে — ৩০ দিনের মধ্যে ফিরিয়ে আনা যাবে।
                </p>
              )}
            <div className="toolbar admin-toolbar">
              <div className="admin-search">
                <Label htmlFor="admin-search-input">আবেদন খুঁজুন</Label>
                <div className="admin-search-box">
                  <Search className="admin-search-icon" />
                  <Input
                    id="admin-search-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(sanitizeText(e.target.value, 80))}
                    placeholder={t(STR.admin.searchPh)} maxLength={80} autoComplete="off"
                    className="admin-search-input"
                  />
                </div>
              </div>
              <div className="admin-filter">
                <Label htmlFor="admin-status-filter">স্ট্যাটাস ফিল্টার</Label>
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as "all" | ApplicationStatus)}
              >
                <SelectTrigger id="admin-status-filter" className="admin-filter-trigger">
                  <SelectValue placeholder={t(STR.admin.statusAll)}>
                    {(value: string) =>
                      value === "all"
                        ? t(STR.admin.statusAll)
                        : t(STR.statusLabel[value as ApplicationStatus])}
                  </SelectValue>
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
            </div>

            {appsError ? (
              <p className="rounded-xl border border-red-200 bg-red-50 p-6 text-center font-bold text-red-800">
                আবেদন লোড করা যায়নি — উপরের "আবার চেষ্টা করুন" বাটনে চাপ দিন।
              </p>
            ) : !appsLoaded ? (
              <p className="rounded-xl border bg-white p-6 text-center font-semibold text-neutral-600">আবেদন লোড হচ্ছে…</p>
            ) : filtered.length === 0 ? (
              <p className="rounded-xl border bg-white p-6 text-center font-semibold text-neutral-600">
                {section === "deleted" ? "মুছে ফেলা কোনো আবেদন নেই।" : t(STR.admin.noResults)}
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
                    onEdit={onEditApp}
                    onDelete={onDeleteApp}
                    onRestore={onRestoreApp}
                    deletedAt={deleted[app.id]}
                  />
                ))}
              </div>
            )}

            <p className="admin-trx-note rounded-xl border border-amber-300 bg-amber-50 text-center font-semibold text-amber-900">
              <MoneyText text={t(STR.admin.trxNote)} />
            </p>
            </>)}
            </div>
          </div>
          </>
        )}
      </div>
    </>
  );
}
