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
