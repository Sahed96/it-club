// Admin exports: CSV (Excel-friendly, UTF-8 BOM), Excel (.xls table)
// and ZIP with member photos. ZIP is written by hand (stored, no
// compression) so no extra dependency is needed.
import { signedPhotoUrl, type Application } from "@/lib/store";

const HEADERS = [
  "আবেদন আইডি", "সদস্য নম্বর", "নাম", "পিতার নাম", "মাতার নাম", "লিঙ্গ",
  "বিষয়", "প্রতিষ্ঠান", "ঠিকানা", "জাতীয় পরিচয়পত্র/জন্মসনদ", "মোবাইল",
  "ইমেইল", "পেমেন্ট মাধ্যম", "প্রেরক মোবাইল", "TrxID", "অবস্থা",
  "পেমেন্ট অবস্থা", "আবেদনের তারিখ",
];

function rowOf(a: Application): string[] {
  return [
    a.id, a.memberNo, a.name, a.father, a.mother, a.gender, a.subject,
    a.school, a.address, a.nid, a.mobile, a.email, a.payMethod,
    a.senderMobile, a.trxId, a.status, a.paymentStatus,
    new Date(a.createdAt).toLocaleDateString("en-GB"),
  ];
}

// Neutralise spreadsheet formula injection: a name/address starting
// with = + - @ must open as text in Excel, never as a formula.
const safeCell = (v: string) => {
  const s = String(v ?? "");
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
};
const csvCell = (v: string) => `"${safeCell(v).replace(/"/g, '""')}"`;

export function applicationsCsv(apps: Application[]): string {
  return [HEADERS, ...apps.map(rowOf)]
    .map((r) => r.map(csvCell).join(","))
    .join("\r\n");
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const stamp = () => new Date().toISOString().slice(0, 10);

export function downloadCsv(apps: Application[]) {
  download(
    new Blob(["\uFEFF" + applicationsCsv(apps)], { type: "text/csv;charset=utf-8" }),
    `it-club-members-${stamp()}.csv`,
  );
}

export function downloadExcel(apps: Application[]) {
  const esc = (v: string) =>
    safeCell(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const rows = [HEADERS, ...apps.map(rowOf)]
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
    .join("");
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table border="1">${rows}</table></body></html>`;
  download(
    new Blob(["\uFEFF" + html], { type: "application/vnd.ms-excel;charset=utf-8" }),
    `it-club-members-${stamp()}.xls`,
  );
}

// --- Minimal ZIP writer (stored entries) ------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function makeZip(files: { name: string; data: Uint8Array }[]): Blob {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const crc = crc32(f.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 names
    local.setUint32(14, crc, true);
    local.setUint32(18, f.data.length, true);
    local.setUint32(22, f.data.length, true);
    local.setUint16(26, name.length, true);
    chunks.push(new Uint8Array(local.buffer), name, f.data);

    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, f.data.length, true);
    cen.setUint32(24, f.data.length, true);
    cen.setUint16(28, name.length, true);
    cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), name);
    offset += 30 + name.length + f.data.length;
  }
  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, new Uint8Array(end.buffer)] as BlobPart[], {
    type: "application/zip",
  });
}

// ZIP: members.csv + one folder per member with all uploaded photos.
export async function downloadZipWithPhotos(apps: Application[]) {
  const enc = new TextEncoder();
  const files: { name: string; data: Uint8Array }[] = [
    { name: "members.csv", data: enc.encode("\uFEFF" + applicationsCsv(apps)) },
  ];
  for (const app of apps) {
    const folder = `${app.memberNo || app.id}-${app.name}`.replace(/[\\/:*?"<>|]/g, "-");
    for (const [kind, path] of Object.entries(app.photos)) {
      if (!path) continue;
      const url = await signedPhotoUrl(path);
      if (!url) continue;
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        files.push({
          name: `${folder}/${kind}.jpg`,
          data: new Uint8Array(await res.arrayBuffer()),
        });
      } catch {
        /* skip a photo that fails; CSV still has the member */
      }
    }
  }
  download(makeZip(files), `it-club-members-${stamp()}.zip`);
}
