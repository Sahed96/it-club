// IT Club — shared data layer (Supabase).
// Schema: supabase/schema.sql — applications, admins (allowlist), RLS,
// RPCs (status lookup, public counts, approve), private
// 'application-files' storage bucket, realtime on applications.
// Applicants sign in with email + password (or Google); admins are
// allowlisted by email in the admins table. No demo/seed data.

export type ApplicationStatus = "pending" | "verifying" | "approved" | "rejected";

export interface ApplicationPhotos {
  photo?: string;
  stampPhoto?: string;
  nidPhoto?: string;
  parentNidPhoto?: string;
  guardianSign?: string;
}

export interface Application {
  id: string;
  name: string;
  father: string;
  mother: string;
  gender: string;
  subject: string;
  school: string;
  address: string;
  nid: string;
  mobile: string;
  email: string;
  payMethod: string;
  senderMobile: string;
  trxId: string;
  // Storage paths in the private bucket (signedPhotoUrl to display).
  photos: ApplicationPhotos;
  status: ApplicationStatus;
  paymentStatus: string;
  memberNo: string;
  createdAt: string;
  // Applicant asked to cancel — admin sees the request and confirms it.
  cancelRequested?: boolean;
  cancelRequestedAt?: string;
  // Added by the admin by hand (offline member) instead of the online form.
  manual?: boolean;
}

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: "অপেক্ষমাণ",
  verifying: "যাচাই চলছে",
  approved: "অনুমোদিত",
  rejected: "বাতিল",
};

// Bengali digits -> Latin digits (for mobile / NID / TrxID checks)
export const bnToEn = (s: string): string =>
  (s || "").replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d).toString());
// Latin digits -> Bengali digits (for display)
export const enToBn = (s: string | number | null | undefined): string =>
  String(s == null ? "" : s).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
export const digitsOnly = (s: string): string => bnToEn(s).replace(/\D/g, "");

// Application ID: ITC-YYYY-XXXX. Uniqueness is enforced by the primary
// key; a rare collision surfaces as a duplicate error on submit.
export function generateApplicationId(): string {
  const year = new Date().getFullYear();
  return `ITC-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Human-readable file size for the upload UI (e.g. "1.4 MB").
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Client-side image resize: scaled to at most 800px on the long side and
// saved as JPEG 0.8, so uploads stay small without the user doing anything.
export function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("ফাইল পড়া যায়নি"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("ছবি খোলা যায়নি"));
      img.onload = () => {
        const maxSide = 800;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          const scale = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d")?.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// =====================================================================
// Supabase data layer (async).
// Schema: supabase/schema.sql — applications, admins, RLS, RPCs,
// private 'application-files' bucket, realtime on applications.
// =====================================================================
import { APPLICATION_FILES_BUCKET, getSupabase } from "@/lib/supabase";

export type PaymentStatus = "unverified" | "verifying" | "verified" | "rejected";

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unverified: "অযাচাইকৃত",
  verifying: "যাচাই চলছে",
  verified: "যাচাইকৃত",
  rejected: "বাতিল",
};

const PAYMENT_TO_CODE: Record<string, PaymentStatus> = {
  "অযাচাইকৃত": "unverified",
  "যাচাই চলছে": "verifying",
  "যাচাইকৃত": "verified",
  unverified: "unverified",
  verifying: "verifying",
  verified: "verified",
  rejected: "rejected",
};

export function paymentStatusCode(value: string): PaymentStatus {
  return PAYMENT_TO_CODE[value] ?? "unverified";
}

interface ApplicationRow {
  id: string;
  user_id: string | null;
  name: string;
  father: string;
  mother: string;
  gender: string;
  subject: string;
  school: string;
  address: string;
  nid: string;
  mobile: string;
  email: string;
  pay_method: string;
  sender_mobile: string;
  trx_id: string;
  photo_path: string | null;
  stamp_photo_path: string | null;
  nid_photo_path: string | null;
  parent_nid_photo_path: string | null;
  guardian_sign_path: string | null;
  status: ApplicationStatus;
  payment_status: PaymentStatus;
  member_no: string | null;
  cancel_requested: boolean;
  cancel_requested_at: string | null;
  manual: boolean;
  created_at: string;
}

const PHOTO_COLUMNS = {
  photo: "photo_path",
  stampPhoto: "stamp_photo_path",
  nidPhoto: "nid_photo_path",
  parentNidPhoto: "parent_nid_photo_path",
  guardianSign: "guardian_sign_path",
} as const;

function rowToApplication(row: ApplicationRow): Application {
  return {
    id: row.id,
    name: row.name,
    father: row.father,
    mother: row.mother,
    gender: row.gender,
    subject: row.subject,
    school: row.school,
    address: row.address,
    nid: row.nid,
    mobile: row.mobile,
    email: row.email,
    payMethod: row.pay_method,
    senderMobile: row.sender_mobile,
    trxId: row.trx_id,
    // Storage paths, not data URLs. Use signedPhotoUrl() to display.
    photos: {
      photo: row.photo_path ?? undefined,
      stampPhoto: row.stamp_photo_path ?? undefined,
      nidPhoto: row.nid_photo_path ?? undefined,
      parentNidPhoto: row.parent_nid_photo_path ?? undefined,
      guardianSign: row.guardian_sign_path ?? undefined,
    },
    status: row.status,
    paymentStatus: PAYMENT_STATUS_LABELS[row.payment_status] ?? row.payment_status,
    memberNo: row.member_no ?? "",
    createdAt: row.created_at,
    cancelRequested: row.cancel_requested,
    cancelRequestedAt: row.cancel_requested_at ?? undefined,
    manual: row.manual,
  };
}

function applicationToRow(app: Application, userId: string | null) {
  return {
    id: app.id,
    user_id: userId,
    name: app.name,
    father: app.father,
    mother: app.mother,
    gender: app.gender,
    subject: app.subject,
    school: app.school,
    address: app.address,
    nid: app.nid,
    mobile: digitsOnly(app.mobile),
    email: app.email,
    pay_method: app.payMethod,
    sender_mobile: digitsOnly(app.senderMobile),
    trx_id: app.trxId,
    photo_path: app.photos.photo ?? null,
    stamp_photo_path: app.photos.stampPhoto ?? null,
    nid_photo_path: app.photos.nidPhoto ?? null,
    parent_nid_photo_path: app.photos.parentNidPhoto ?? null,
    guardian_sign_path: app.photos.guardianSign ?? null,
    status: app.status,
    payment_status: paymentStatusCode(app.paymentStatus),
    member_no: app.memberNo || null,
    cancel_requested: Boolean(app.cancelRequested),
    manual: Boolean(app.manual),
  };
}

async function currentUserId(): Promise<string | null> {
  const { data } = await getSupabase().auth.getUser();
  return data.user?.id ?? null;
}

// Upload one compressed data-URL photo to the private bucket.
// Path pattern required by storage policies: <user_id>/<application_id>/<file>.jpg
export async function uploadApplicationPhoto(
  applicationId: string,
  kind: keyof ApplicationPhotos,
  dataUrl: string,
): Promise<string> {
  const userId = await currentUserId();
  if (!userId) throw new Error("আগে লগইন করুন");
  const blob = await (await fetch(dataUrl)).blob();
  const path = `${userId}/${applicationId}/${kind}.jpg`;
  const { error } = await getSupabase()
    .storage.from(APPLICATION_FILES_BUCKET)
    .upload(path, blob, { contentType: "image/jpeg", upsert: true });
  if (error) throw error;
  return path;
}

// Cache signed URLs: a fresh signed URL is a new URL, so re-signing on
// every admin refresh made the browser re-download every member photo
// (cache miss each time). Reuse until shortly before the 1h expiry.
const signedUrlCache = new Map<string, { url: string; expiresAt: number }>();

export async function signedPhotoUrl(path: string): Promise<string | null> {
  if (!path || path.startsWith("data:")) return path || null;
  const hit = signedUrlCache.get(path);
  if (hit && hit.expiresAt > Date.now()) return hit.url;
  const { data, error } = await getSupabase()
    .storage.from(APPLICATION_FILES_BUCKET)
    .createSignedUrl(path, 60 * 60);
  if (error || !data?.signedUrl) return null;
  if (signedUrlCache.size > 500) signedUrlCache.clear();
  signedUrlCache.set(path, {
    url: data.signedUrl,
    expiresAt: Date.now() + 55 * 60 * 1000,
  });
  return data.signedUrl;
}

// Submit: upload photos first, then insert the row (RLS requires the
// applicant to be signed in and the row to start pending/unverified).
export async function submitApplication(app: Application): Promise<Application> {
  const userId = await currentUserId();
  if (!userId) throw new Error("আবেদন জমা দিতে আগে লগইন করুন");
  const photos: ApplicationPhotos = {};
  for (const kind of Object.keys(PHOTO_COLUMNS) as (keyof ApplicationPhotos)[]) {
    const value = app.photos[kind];
    if (value?.startsWith("data:")) {
      photos[kind] = await uploadApplicationPhoto(app.id, kind, value);
    } else if (value) {
      photos[kind] = value;
    }
  }
  const row = applicationToRow(
    { ...app, photos, status: "pending", paymentStatus: "unverified", memberNo: "" },
    userId,
  );
  // 4-digit IDs can collide; on a primary-key clash mint a fresh ID
  // and retry (photo paths stay valid — they are just storage keys).
  for (let attempt = 0; ; attempt++) {
    const { data, error } = await getSupabase()
      .from("applications")
      .insert(row)
      .select()
      .single();
    if (!error) return rowToApplication(data as ApplicationRow);
    const msg = `${(error as { code?: string }).code ?? ""} ${error.message ?? ""}`.toLowerCase();
    const idClash = msg.includes("23505") && (msg.includes("pkey") || msg.includes("applications_pkey"));
    if (!idClash || attempt >= 2) throw error;
    row.id = generateApplicationId();
  }
}

// Admin list (RLS: admin sees all, applicant sees only own).
export async function fetchApplications(): Promise<Application[]> {
  const { data, error } = await getSupabase()
    .from("applications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as ApplicationRow[]).map(rowToApplication);
}

export async function fetchMyApplication(): Promise<Application | null> {
  const userId = await currentUserId();
  if (!userId) return null;
  const { data, error } = await getSupabase()
    .from("applications")
    .select("*")
    .eq("user_id", userId)
    .neq("status", "rejected")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? rowToApplication(data as ApplicationRow) : null;
}

// Public status lookup without an account (ID + mobile must both match).
export async function fetchApplicationStatus(
  id: string,
  mobile: string,
): Promise<Pick<Application, "id" | "name" | "subject" | "status" | "memberNo" | "createdAt"> & { paymentStatus: string } | null> {
  const { data, error } = await getSupabase().rpc("get_application_status", {
    p_id: id.trim().toUpperCase(),
    p_mobile: digitsOnly(mobile),
  });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    subject: row.subject,
    status: row.status,
    paymentStatus: PAYMENT_STATUS_LABELS[row.payment_status as PaymentStatus] ?? row.payment_status,
    memberNo: row.member_no ?? "",
    createdAt: row.created_at,
  };
}

export async function fetchPublicCounts(): Promise<{ members: number; applications: number }> {
  const { data, error } = await getSupabase().rpc("get_public_counts");
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return {
    members: Number(row?.members ?? 0),
    applications: Number(row?.applications ?? 0),
  };
}

// --- Next seminar (admin setting, shown on the home stat card) ----------
// Stored as one row in public.site_settings (key = 'next_seminar',
// value = {date, time, topic}). Public read, admin-only write (RLS).
// Until the site_settings SQL has run, fetchSeminar returns null and
// the home card keeps showing "শীঘ্রই জানানো হবে" — never an error.
export interface SeminarInfo {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h) or ""
  topic: string;
}

const SEMINAR_KEY = "next_seminar";

export async function fetchSeminar(): Promise<SeminarInfo | null> {
  try {
    const { data, error } = await getSupabase()
      .from("site_settings")
      .select("value")
      .eq("key", SEMINAR_KEY)
      .maybeSingle();
    if (error || !data?.value) return null;
    const v = data.value as Partial<SeminarInfo>;
    if (!v.date || !/^\d{4}-\d{2}-\d{2}$/.test(v.date)) return null;
    return { date: v.date, time: v.time ?? "", topic: v.topic ?? "" };
  } catch {
    return null;
  }
}

export async function saveSeminar(info: SeminarInfo): Promise<void> {
  const { error } = await getSupabase()
    .from("site_settings")
    .upsert(
      { key: SEMINAR_KEY, value: info, updated_at: new Date().toISOString() },
      { onConflict: "key" },
    );
  if (error) throw error;
}

export async function clearSeminar(): Promise<void> {
  const { error } = await getSupabase()
    .from("site_settings")
    .delete()
    .eq("key", SEMINAR_KEY);
  if (error) throw error;
}

// Realtime: home card updates the moment the admin saves a new date.
export function subscribeSeminar(onChange: () => void): () => void {
  const supabase = getSupabase();
  const channel = supabase
    .channel(`site-settings-changes-${++channelSeq}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "site_settings" },
      () => onChange(),
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}

const BN_WEEKDAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

// "2027-01-09" -> "শনিবার, ৯ জানুয়ারি ২০২৭" (parsed as a local date,
// so the weekday never shifts with timezone).
export function formatSeminarDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  const dt = new Date(y, m - 1, d);
  return `${BN_WEEKDAYS[dt.getDay()]}, ${enToBn(d)} ${BN_MONTHS[m - 1]} ${enToBn(y)}`;
}

// "14:30" -> "বিকাল ২:৩০টা"
export function formatSeminarTime(timeStr: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(timeStr || "");
  if (!match) return "";
  const h24 = Number(match[1]);
  const minute = match[2];
  const period =
    h24 < 5 ? "রাত" : h24 < 12 ? "সকাল" : h24 < 15 ? "দুপুর" :
    h24 < 18 ? "বিকাল" : h24 < 20 ? "সন্ধ্যা" : "রাত";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${period} ${enToBn(h12)}:${enToBn(minute)}টা`;
}

// A past seminar date is stale — home falls back to "শীঘ্রই জানানো হবে".
export function isSeminarUpcoming(info: SeminarInfo | null): boolean {
  if (!info?.date) return false;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return info.date >= today;
}

export async function updateApplicationRemote(
  id: string,
  patch: Partial<Application>,
): Promise<Application> {
  const row: Record<string, unknown> = {};
  if (patch.status) row.status = patch.status;
  // Admin edit/modify of member details.
  const textFields = {
    name: "name", father: "father", mother: "mother", gender: "gender",
    subject: "subject", school: "school", address: "address", nid: "nid",
    mobile: "mobile", email: "email", payMethod: "pay_method",
    senderMobile: "sender_mobile", trxId: "trx_id",
  } as const;
  for (const [key, col] of Object.entries(textFields)) {
    const v = patch[key as keyof typeof textFields];
    if (v !== undefined) row[col] = key === "mobile" || key === "senderMobile" ? digitsOnly(v) : v;
  }
  if (patch.paymentStatus) row.payment_status = paymentStatusCode(patch.paymentStatus);
  if (patch.memberNo !== undefined) row.member_no = patch.memberNo || null;
  if (patch.cancelRequested !== undefined) {
    row.cancel_requested = patch.cancelRequested;
    row.cancel_requested_at = patch.cancelRequested ? new Date().toISOString() : null;
  }
  const { data, error } = await getSupabase()
    .from("applications")
    .update(row)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return rowToApplication(data as ApplicationRow);
}

// Admin approve: assigns the next ITC-M-#### member number server-side.
export async function approveApplicationRemote(id: string): Promise<string> {
  const { data, error } = await getSupabase().rpc("approve_application", { p_id: id });
  if (error) throw error;
  return data as string;
}

export async function requestCancelRemote(id: string): Promise<Application> {
  return updateApplicationRemote(id, { cancelRequested: true });
}

// Realtime: admin list / applicant status update without refresh.
let channelSeq = 0;

export function subscribeApplications(onChange: () => void): () => void {
  const supabase = getSupabase();
  // Unique channel name per subscription: with the shared browser client,
  // reusing one name collides with a channel that is still being removed
  // (React dev double-effects, page revisits) and can stack duplicates.
  // Debounce: a burst of row changes must not refetch the whole list
  // once per event.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    if (timer) return;
    timer = setTimeout(() => {
      timer = undefined;
      onChange();
    }, 400);
  };
  const channel = supabase
    .channel(`applications-changes-${++channelSeq}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "applications" },
      schedule,
    )
    .subscribe();
  return () => {
    if (timer) clearTimeout(timer);
    void supabase.removeChannel(channel);
  };
}

// Auth helpers: email + password, Google OAuth, admin allowlist check.
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  metadata?: { name?: string; phone?: string },
) {
  const { data, error } = await getSupabase().auth.signUp({
    email,
    password,
    options: metadata ? { data: metadata } : undefined,
  });
  if (error) throw error;
  // Supabase hides duplicate signups: an existing email returns a user
  // with NO identities and no session instead of an error. Surface it,
  // otherwise the UI wrongly says "check your email to verify".
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0)
    throw new Error("User already registered");
  // user is set even when email confirmation is pending; session is
  // null until the confirmation link is clicked.
  return { user: data.user, session: data.session };
}

export async function signInWithGoogle(redirectTo: string) {
  const { error } = await getSupabase().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error) throw error;
}

export async function signOut() {
  await getSupabase().auth.signOut();
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const supabase = getSupabase();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email;
  if (!email) return false;
  // Primary: security-definer RPC checks the JWT email against the
  // allowlist server-side (admins table itself is not readable by
  // non-admins under RLS, so a direct select can silently return []).
  const { data: rpcResult, error: rpcError } = await supabase.rpc("is_admin");
  if (!rpcError && typeof rpcResult === "boolean") return rpcResult;
  // Fallback: direct allowlist lookup (older schema without the RPC).
  const { data: rows, error } = await supabase
    .from("admins")
    .select("email")
    .eq("email", email.toLowerCase())
    .limit(1);
  return !error && Boolean(rows?.length);
}

// --- Admin management (allowlist) -----------------------------------------
// Admins are added by Gmail only — the person registers/logs in with
// that Gmail themselves, no password is ever collected. RLS must allow
// admins to insert/delete on public.admins (see schema policies).
export interface AdminEntry {
  email: string;
  createdAt: string;
}

export async function fetchAdmins(): Promise<AdminEntry[]> {
  const { data, error } = await getSupabase()
    .from("admins")
    .select("email, created_at")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({ email: r.email, createdAt: r.created_at }));
}

export async function addAdmin(email: string): Promise<AdminEntry> {
  const clean = email.trim().toLowerCase();
  const { data, error } = await getSupabase()
    .from("admins")
    .insert({ email: clean })
    .select("email, created_at")
    .single();
  if (error) throw error;
  return { email: data.email, createdAt: data.created_at };
}

export async function removeAdmin(email: string): Promise<void> {
  const { data } = await getSupabase().auth.getUser();
  const mine = data.user?.email?.toLowerCase();
  if (mine && mine === email.trim().toLowerCase())
    throw new Error("নিজেকে অ্যাডমিন থেকে সরানো যাবে না।");
  const { error } = await getSupabase()
    .from("admins")
    .delete()
    .eq("email", email.trim().toLowerCase());
  if (error) throw error;
}

// --- Session / auth state ------------------------------------------------
export async function getCurrentUser() {
  const { data } = await getSupabase().auth.getUser();
  return data.user;
}

// Which dashboard the status tab should open: allowlisted admins go to
// /admin, everyone else to the applicant dashboard (/status).
export async function resolveDashboardHref(): Promise<string> {
  try {
    return (await isCurrentUserAdmin()) ? "/admin" : "/status";
  } catch {
    return "/status";
  }
}

// Manual member entry (admin, offline form): insert as admin, then the
// approve RPC assigns the next ITC-M-#### member number server-side.
export async function saveManualMemberRemote(data: {
  name: string;
  father: string;
  mobile: string;
  subject: string;
  school?: string;
  payMethod?: string;
  trxId?: string;
}): Promise<Application> {
  const year = new Date().getFullYear();
  const app: Application = {
    id: `ITC-${year}-M-${Date.now().toString(36).toUpperCase()}`,
    name: data.name.trim(),
    father: data.father.trim(),
    mother: "",
    gender: "",
    subject: data.subject,
    school: data.school?.trim() || "",
    address: "",
    nid: "",
    mobile: digitsOnly(data.mobile),
    email: "",
    payMethod: data.payMethod || "",
    senderMobile: digitsOnly(data.mobile),
    trxId: data.trxId ? bnToEn(data.trxId).replace(/\s/g, "").toUpperCase() : "",
    photos: {},
    status: "pending",
    paymentStatus: "unverified",
    memberNo: "",
    createdAt: new Date().toISOString(),
    manual: true,
  };
  const { error } = await getSupabase()
    .from("applications")
    .insert(applicationToRow(app, null));
  if (error) throw error;
  let memberNo: string;
  try {
    memberNo = await approveApplicationRemote(app.id);
  } catch (err) {
    // Never leave a half-created pending manual member behind.
    await getSupabase().from("applications").delete().eq("id", app.id);
    throw err;
  }
  return { ...app, status: "approved", paymentStatus: "যাচাইকৃত", memberNo };
}

// Bengali, user-facing message for common Supabase/Postgres errors.
export function friendlyError(err: unknown): string {
  // Supabase PostgrestError/AuthError are plain objects ({message, code,
  // details, hint}), not Error instances — String(err) gave the useless
  // "[object Object]". Pull the real fields out so the actual cause shows.
  let msg = "";
  if (err instanceof Error) msg = err.message;
  else if (err && typeof err === "object") {
    const e = err as Record<string, unknown>;
    const parts = [e.message, e.details, e.hint]
      .filter((v): v is string => typeof v === "string" && Boolean(v.trim()));
    msg = parts.join(" — ");
    if (typeof e.code === "string" && e.code) msg = msg ? `${msg} (${e.code})` : e.code;
    if (!msg) { try { msg = JSON.stringify(err); } catch { msg = ""; } }
  } else msg = String(err ?? "");
  const lower = msg.toLowerCase();
  if (lower.includes("আগে লগইন") || lower.includes("লগইন করুন")) return msg;
  if (lower.includes("invalid login credentials"))
    return "ইমেইল বা পাসওয়ার্ড ভুল। আবার চেষ্টা করুন।";
  if (lower.includes("email not confirmed"))
    return "ইমেইল যাচাই হয়নি। আপনার ইমেইলে পাঠানো লিংকে ক্লিক করে তারপর লগইন করুন।";
  if (lower.includes("already registered") || lower.includes("already been registered"))
    return "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন।";
  if (lower.includes("password should be"))
    return "পাসওয়ার্ড আরও শক্তিশালী করুন: কমপক্ষে ৮ অক্ষর, অক্ষর ও সংখ্যা মিলিয়ে দিন।";
  if (lower.includes("duplicate") || lower.includes("unique")) {
    if (lower.includes("admins")) return "এই Gmail আগেই অ্যাডমিন করা আছে।";
    if (lower.includes("trx")) return "এই TrxID দিয়ে আগেই আবেদন করা হয়েছে।";
    if (lower.includes("mobile")) return "এই মোবাইল নম্বর দিয়ে আগেই আবেদন করা হয়েছে।";
    if (lower.includes("user")) return "আপনার অ্যাকাউন্ট থেকে আগেই আবেদন করা হয়েছে। স্ট্যাটাস পেজে দেখুন।";
    return "এই তথ্য দিয়ে আগেই আবেদন করা হয়েছে।";
  }
  if (lower.includes("row-level security") || lower.includes("permission"))
    return `অনুমতি নেই। লগইন করে আবার চেষ্টা করুন। (${msg})`;
  if (lower.includes("failed to fetch") || lower.includes("network"))
    return "ইন্টারনেট সংযোগে সমস্যা। আবার চেষ্টা করুন।";
  return msg || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।";
}
