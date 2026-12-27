// IT Club — shared data layer (localStorage for now).
// TODO (Supabase): when the Supabase project is ready, replace the body of
// saveApplication() / updateApplication() / loadApplications() with
// supabase.from('applications') calls (see supabase/schema.sql). The rest of
// the app reads through these functions only, so no other code has to change.
// Storage bucket for photos: 'application-files' (see schema.sql).
// Auth (later): applicants keep mobile + application ID; admins sign in with
// email + password via Supabase Auth; Google sign-in via Supabase Auth OAuth.

export const STORE_KEY = "itclub_applications_v1";
export const ADMIN_SESSION_KEY = "itclub_admin_session";
export const MEMBER_COUNTER_KEY = "itclub_member_counter_v1";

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
  photos: ApplicationPhotos;
  status: ApplicationStatus;
  paymentStatus: string;
  memberNo: string;
  createdAt: string;
  sample?: boolean;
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

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function samplePhoto(initials: string, bg: string): string {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='148' height='168'><rect width='148' height='168' fill='" +
    bg +
    "'/><circle cx='74' cy='62' r='30' fill='#ffffff'/><path d='M14 168 Q74 96 134 168 Z' fill='#ffffff'/><text x='74' y='158' font-size='20' text-anchor='middle' font-family='sans-serif' fill='#333'>" +
    initials +
    "</text></svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Sample demo data for the admin dashboard; real applications are marked separately.
// Seed counts for the FIRST PAINT: the home page's "মোট সদস্য" pill and
// stats strip render these immediately (so they are in the SSR HTML),
// and the real counts replace them once the store loads in the browser.
// They match the seed rows below (3 applications, 1 approved member).
export const SEED_APPLICATION_COUNT = 3;
export const SEED_MEMBER_COUNT = 1;

function seedSamples(): Application[] {
  const now = new Date().toISOString();
  return [
    {
      id: "ITC-2026-1001",
      name: "আরিফ হোসেন",
      father: "মোঃ করিম হোসেন",
      mother: "আমিনা বেগম",
      gender: "পুরুষ",
      subject: "Computer Hardware",
      school: "বগুড়া জিলা স্কুল",
      address: "মালতিনগর, বগুড়া",
      nid: "1234567890",
      mobile: "01711111111",
      email: "arif@example.com",
      payMethod: "বিকাশ",
      senderMobile: "01711111111",
      trxId: "9HX7K2M4PQ",
      photos: { photo: samplePhoto("আরিফ", "#cfe8ff") },
      status: "pending",
      paymentStatus: "অযাচাইকৃত",
      memberNo: "",
      createdAt: now,
      sample: true,
    },
    {
      id: "ITC-2026-1002",
      name: "নুসরাত জাহান",
      father: "মোঃ রফিকুল ইসলাম",
      mother: "সালমা বেগম",
      gender: "মহিলা",
      subject: "Freelancing",
      school: "বগুড়া সরকারি মহিলা কলেজ",
      address: "সূত্রাপুর, বগুড়া",
      nid: "1234567890123",
      mobile: "01822222222",
      email: "nusrat@example.com",
      payMethod: "নগদ",
      senderMobile: "01822222222",
      trxId: "8CJ4TR9XLM",
      photos: { photo: samplePhoto("নুসরাত", "#ffe1ec") },
      status: "verifying",
      paymentStatus: "যাচাই চলছে",
      memberNo: "",
      createdAt: now,
      sample: true,
    },
    {
      id: "ITC-2026-1003",
      name: "তানভীর আহমেদ",
      father: "মোঃ জামাল আহমেদ",
      mother: "রোকেয়া বেগম",
      gender: "পুরুষ",
      subject: "AI (Artificial Intelligence)",
      school: "বগুড়া পলিটেকনিক ইনস্টিটিউট",
      address: "কলোনি, বগুড়া",
      nid: "9876543210",
      mobile: "01933333333",
      email: "tanvir@example.com",
      payMethod: "বিকাশ",
      senderMobile: "01933333333",
      trxId: "7BK8MN2QRT",
      photos: { photo: samplePhoto("তানভীর", "#d4edda") },
      status: "approved",
      paymentStatus: "যাচাইকৃত",
      memberNo: "ITC-M-1003",
      createdAt: now,
      sample: true,
    },
  ];
}

export function loadApplications(): Application[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const seed = seedSamples();
      localStorage.setItem(STORE_KEY, JSON.stringify(seed));
      return seed;
    }
    return (JSON.parse(raw) as Application[]) || [];
  } catch {
    return [];
  }
}

export function saveApplications(list: Application[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(STORE_KEY, JSON.stringify(list));
}

export function saveApplication(app: Application): Application {
  // TODO (Supabase): await supabase.from('applications').insert({...app})
  const list = loadApplications();
  list.push(app);
  saveApplications(list);
  return app;
}

export function updateApplication(
  id: string,
  patch: Partial<Application>,
): Application | null {
  // TODO (Supabase): await supabase.from('applications').update(patch).eq('id', id)
  const list = loadApplications();
  const i = list.findIndex((a) => a.id === id);
  if (i < 0) return null;
  list[i] = { ...list[i], ...patch };
  saveApplications(list);
  return list[i];
}

export function findApplication(id: string, mobile: string): Application | null {
  const list = loadApplications();
  const m = digitsOnly(mobile);
  return (
    list.find(
      (a) => a.id === (id || "").trim().toUpperCase() && digitsOnly(a.mobile) === m,
    ) || null
  );
}

// Admin lookup when an applicant has lost the application ID.
export function findApplicationsByMobile(mobile: string): Application[] {
  const list = loadApplications();
  const m = digitsOnly(mobile);
  if (!m) return [];
  return list.filter((a) => digitsOnly(a.mobile) === m);
}

export function generateApplicationId(): string {
  const year = new Date().getFullYear();
  const list = loadApplications();
  let id = "";
  do {
    id = `ITC-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (list.some((a) => a.id === id));
  return id;
}

// Member numbers auto-increment: ITC-M-1001, ITC-M-1002, ... — one by one
// as members join, never random. The counter starts above the highest
// member number already in the store (so the sample ITC-M-1003 is safe).
export function generateMemberNo(): string {
  const list = loadApplications();
  let max = 1000;
  for (const a of list) {
    const m = /^ITC-M-(\d+)$/.exec(a.memberNo || "");
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  let counter = 1000;
  try {
    counter = parseInt(localStorage.getItem(MEMBER_COUNTER_KEY) || "", 10) || 0;
  } catch {
    /* ignore */
  }
  const next = Math.max(max, counter) + 1;
  try {
    localStorage.setItem(MEMBER_COUNTER_KEY, String(next));
  } catch {
    /* ignore */
  }
  return `ITC-M-${next}`;
}

// Total members = approved applications that already have a member number.
export function countMembers(): number {
  return loadApplications().filter((a) => a.status === "approved" && a.memberNo).length;
}

// --- Cancel flow -------------------------------------------------------
// Applicant asks to cancel (after confirming). The request is stored on the
// application, so the admin dashboard sees it at once from the same store.
export function requestCancel(id: string): Application | null {
  return updateApplication(id, {
    cancelRequested: true,
    cancelRequestedAt: new Date().toISOString(),
  });
}

// Admin confirms a cancel request: the application becomes rejected.
export function confirmCancel(id: string): Application | null {
  return updateApplication(id, {
    status: "rejected",
    cancelRequested: false,
  });
}

// Admin dismisses a cancel request (applicant keeps the membership).
export function dismissCancelRequest(id: string): Application | null {
  return updateApplication(id, { cancelRequested: false });
}

// --- Manual member entry (admin, for offline forms) --------------------
export function saveManualMember(data: {
  name: string;
  father: string;
  mobile: string;
  subject: string;
  school?: string;
  payMethod?: string;
  trxId?: string;
}): Application {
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
    status: "approved",
    paymentStatus: "যাচাইকৃত",
    memberNo: generateMemberNo(),
    createdAt: new Date().toISOString(),
    manual: true,
  };
  saveApplication(app);
  return app;
}

// --- Dashboard routing -------------------------------------------------
// Which dashboard a click should open: admins go straight to /admin,
// everyone else to the applicant dashboard (/status).
export function isAdminSession(): boolean {
  if (!isBrowser()) return false;
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function dashboardHref(): string {
  return isAdminSession() ? "/admin" : "/status";
}

// Human-readable file size for the upload UI (e.g. "1.4 MB").
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Client-side image resize: the resolution is fixed automatically in the
// browser (canvas) — the user never picks a resolution. Photos are scaled
// to at most 800px on the long side and saved as JPEG 0.8, so uploads stay
// small without the user doing anything.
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
          const s = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * s);
          h = Math.round(h * s);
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
// Supabase data layer (async). Pages migrate to these functions; the
// localStorage functions above stay only until every page is switched.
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

export async function signedPhotoUrl(path: string): Promise<string | null> {
  if (!path || path.startsWith("data:")) return path || null;
  const { data, error } = await getSupabase()
    .storage.from(APPLICATION_FILES_BUCKET)
    .createSignedUrl(path, 60 * 60);
  return error ? null : data.signedUrl;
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
  const { data, error } = await getSupabase()
    .from("applications")
    .insert(row)
    .select()
    .single();
  if (error) throw error;
  return rowToApplication(data as ApplicationRow);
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

export async function updateApplicationRemote(
  id: string,
  patch: Partial<Application>,
): Promise<Application> {
  const row: Record<string, unknown> = {};
  if (patch.status) row.status = patch.status;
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
export function subscribeApplications(onChange: () => void): () => void {
  const channel = getSupabase()
    .channel("applications-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "applications" },
      () => onChange(),
    )
    .subscribe();
  return () => {
    void getSupabase().removeChannel(channel);
  };
}

// Auth helpers: email + password, Google OAuth, admin allowlist check.
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await getSupabase().auth.signUp({ email, password });
  if (error) throw error;
  return data.user;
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
  const { data } = await getSupabase().auth.getUser();
  const email = data.user?.email;
  if (!email) return false;
  const { data: rows, error } = await getSupabase()
    .from("admins")
    .select("email")
    .eq("email", email.toLowerCase())
    .limit(1);
  return !error && Boolean(rows?.length);
}
