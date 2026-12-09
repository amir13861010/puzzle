import { put } from "@vercel/blob";
import type { Payload } from "payload";
import type { Media } from "@/payload-types";
import { optimizeLossless } from "./optimize";
import { ensureMediaOptimizationTable, readLedger, writeLedger, type LedgerRow } from "./schema";
import type { MediaFileResult, MediaOptimizeProgress, MediaOptimizeReport } from "./types";

type Variant = {
  variant: "original" | "thumbnail" | "card";
  url: string;
  filename: string;
  mime: string | null;
  filesize: number | null;
  title: string;
};

const VARIANT_LABEL = { original: "فایل اصلی", thumbnail: "بندانگشتی", card: "نسخه کارت" };

function variantsOf(doc: Media): Variant[] {
  const name = doc.filename || doc.alt || doc.id;
  const items: Variant[] = [];
  if (doc.url) {
    items.push({ variant: "original", url: doc.url, filename: doc.filename || doc.id, mime: doc.mimeType || null, filesize: doc.filesize ?? null, title: name });
  }
  if (doc.sizes?.thumbnail?.url) {
    items.push({
      variant: "thumbnail",
      url: doc.sizes.thumbnail.url,
      filename: doc.sizes.thumbnail.filename || `${name}-thumbnail`,
      mime: doc.sizes.thumbnail.mimeType || doc.mimeType || null,
      filesize: doc.sizes.thumbnail.filesize ?? null,
      title: name,
    });
  }
  if (doc.sizes?.card?.url) {
    items.push({
      variant: "card",
      url: doc.sizes.card.url,
      filename: doc.sizes.card.filename || `${name}-card`,
      mime: doc.sizes.card.mimeType || doc.mimeType || null,
      filesize: doc.sizes.card.filesize ?? null,
      title: name,
    });
  }
  return items;
}

function mimeFromName(filename: string) {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  if (lower.endsWith(".avif")) return "image/avif";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return null;
}

function alreadyDone(row: LedgerRow | undefined, filesize: number | null) {
  if (!row || row.status === "failed" || filesize == null) return false;
  if (row.status === "optimized") return filesize === row.output_bytes || filesize === row.source_bytes;
  return filesize === row.source_bytes;
}

function blobPath(url: string) {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith("blob.vercel-storage.com")) return null;
    return decodeURIComponent(parsed.pathname.replace(/^\/+/, ""));
  } catch {
    return null;
  }
}

function fileNameOf(url: string, fallback: string) {
  const raw = url.split("?")[0]?.split("/").pop() || fallback;
  try {
    return decodeURIComponent(raw);
  } catch {
    return fallback;
  }
}

function storageKey(doc: Media & { prefix?: string | null }, filename: string) {
  const folder = [doc.prefix, doc._objectKey].filter((part): part is string => Boolean(part)).join("/");
  return folder ? `${folder.replace(/^\/+|\/+$/g, "")}/${filename}` : filename;
}

function blobPublicUrl(key: string) {
  const token = process.env.BLOB_READ_WRITE_TOKEN || "";
  const storeId = token.match(/^vercel_blob_rw_([a-z\d]+)_[a-z\d]+$/i)?.[1]?.toLowerCase();
  const base = process.env.STORAGE_VERCEL_BLOB_BASE_URL || (storeId ? `https://${storeId}.public.blob.vercel-storage.com` : "");
  if (!base) return null;
  const parts = key.split("/");
  const name = encodeURIComponent(parts.pop() || key);
  const dir = parts.join("/");
  return `${base.replace(/\/$/, "")}/${dir ? `${dir}/${name}` : name}`;
}

function keyFromEtag(etag: string) {
  const value = etag.replace(/^W\//, "").replace(/^"|"$/g, "");
  const match = value.match(/^(.*)-(\d{4}-\d{2}-\d{2}T[\d:.]+Z)$/);
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

async function readBytes(url: string, keys: string[], origin: string) {
  const attempts: { url: string; key: string | null }[] = keys
    .map((key) => ({ url: blobPublicUrl(key), key }))
    .filter((item): item is { url: string; key: string } => Boolean(item.url));
  const site = /^https?:\/\//i.test(url) ? url : origin ? new URL(url, origin).href : "";
  if (site) attempts.push({ url: site, key: null });
  let last = "فایل پیدا نشد.";
  for (const attempt of attempts) {
    try {
      const response = await fetch(attempt.url, { cache: "no-store", signal: AbortSignal.timeout(20000) });
      if (!response.ok) {
        last = `دریافت فایل ناموفق بود (${response.status}).`;
        continue;
      }
      const etagKey = keyFromEtag(response.headers.get("etag") || "");
      return { buffer: Buffer.from(await response.arrayBuffer()), key: etagKey || attempt.key || keys[0] || null };
    } catch (error) {
      last = error instanceof Error ? error.message : last;
    }
  }
  throw new Error(last);
}

async function rememberSize(payload: Payload, doc: Media, variant: Variant["variant"], bytes: number) {
  if (variant === "original") {
    await payload.update({ collection: "media", id: doc.id, data: { filesize: bytes }, overrideAccess: true });
    doc.filesize = bytes;
    return;
  }
  const sizes = {
    ...(doc.sizes || {}),
    [variant]: { ...(doc.sizes?.[variant] || {}), filesize: bytes },
  };
  await payload.update({ collection: "media", id: doc.id, data: { sizes }, overrideAccess: true });
  doc.sizes = sizes;
}

export async function runMediaOptimize(input: { origin: string; payload: Payload; onProgress?: (event: MediaOptimizeProgress) => void }): Promise<MediaOptimizeReport> {
  await ensureMediaOptimizationTable(input.payload);
  const ledger = new Map((await readLedger(input.payload)).map((row) => [`${row.media_id}:${row.variant}`, row]));
  const docs: Media[] = [];
  let page = 1;
  while (page < 40) {
    const result = await input.payload.find({ collection: "media", depth: 0, limit: 50, page, overrideAccess: true });
    docs.push(...(result.docs as Media[]));
    if (!result.hasNextPage) break;
    page += 1;
  }

  const jobs = docs.flatMap((doc) => variantsOf(doc).map((variant) => ({ doc, variant })));
  const items: MediaFileResult[] = [];
  let savedNow = 0;
  const counts = { optimized: 0, already: 0, unchanged: 0, skipped: 0, failed: 0 };

  for (let index = 0; index < jobs.length; index += 1) {
    const { doc, variant } = jobs[index];
    const label = `${variant.title} · ${VARIANT_LABEL[variant.variant]}`;
    input.onProgress?.({ type: "progress", index, total: jobs.length, label, state: "start" });
    const row = ledger.get(`${doc.id}:${variant.variant}`);
    let result: MediaFileResult;
    if (alreadyDone(row, variant.filesize)) {
      result = {
        id: `${doc.id}:${variant.variant}`,
        label,
        variant: variant.variant,
        status: "already",
        before: row?.source_bytes || variant.filesize || 0,
        after: row?.output_bytes || variant.filesize || 0,
        saved: row?.saved_bytes || 0,
        note: "قبلاً بررسی شده و دوباره دست زده نشد.",
      };
      counts.already += 1;
    } else {
      result = await optimizeOne(input.payload, doc, variant, label, input.origin);
      counts[result.status === "already" ? "already" : result.status] += 1;
      if (result.status === "optimized") savedNow += result.saved;
    }
    items.push(result);
    input.onProgress?.({ type: "progress", index, total: jobs.length, label, state: "done", status: result.status, saved: result.saved });
  }

  const history = await readLedger(input.payload);
  const savedTotal = history.reduce((sum, row) => sum + (row.status === "optimized" ? Number(row.saved_bytes) || 0 : 0), 0);
  return {
    testedAt: new Date().toISOString(),
    examined: jobs.length,
    optimized: counts.optimized,
    already: counts.already,
    unchanged: counts.unchanged,
    skipped: counts.skipped,
    failed: counts.failed,
    savedNow,
    savedTotal,
    items,
  };
}

async function optimizeOne(payload: Payload, doc: Media, variant: Variant, label: string, origin: string): Promise<MediaFileResult> {
  const id = `${doc.id}:${variant.variant}`;
  const base = { id, label, variant: variant.variant, before: variant.filesize || 0, after: variant.filesize || 0, saved: 0 };
  try {
    const filename = fileNameOf(variant.url, variant.filename);
    const stored = doc as Media & { prefix?: string | null };
    const keys = [...new Set([blobPath(variant.url), storageKey(stored, filename), filename].filter((key): key is string => Boolean(key)))];
    const loaded = await readBytes(variant.url, keys, origin);
    const input = loaded.buffer;
    const before = input.length;
    const mime = variant.mime || mimeFromName(filename);
    const type = (mime || "").toLowerCase();
    const looksSvg = input.subarray(0, 160).toString("utf8").toLowerCase().includes("<svg");
    if (type && !type.startsWith("image/") && !looksSvg) {
      await writeLedger(payload, {
        media_id: doc.id,
        variant: variant.variant,
        url: variant.url,
        label,
        source_bytes: before,
        output_bytes: before,
        saved_bytes: 0,
        status: "skipped",
        note: "این فایل تصویر نیست و برای سالم ماندن محتوا تغییر نکرد.",
      });
      return { ...base, before, after: before, status: "skipped", note: "این فایل تصویر نیست و برای سالم ماندن محتوا تغییر نکرد." };
    }
    const optimized = await optimizeLossless(input, mime);
    if (!optimized) {
      await writeLedger(payload, {
        media_id: doc.id,
        variant: variant.variant,
        url: variant.url,
        label,
        source_bytes: before,
        output_bytes: before,
        saved_bytes: 0,
        status: "unchanged",
        note: "نسخهٔ کوچک‌ترِ بدون افت کیفیت پیدا نشد.",
      });
      return { ...base, before, after: before, status: "unchanged", note: "نسخهٔ کوچک‌ترِ بدون افت کیفیت پیدا نشد." };
    }
    const pathname = loaded.key || keys[0];
    if (!pathname) throw new Error("مسیر ذخیرهٔ فایل روی Blob پیدا نشد.");
    await put(pathname, optimized.buffer, {
      access: "public",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: mime || "application/octet-stream",
      token: process.env.BLOB_READ_WRITE_TOKEN || undefined,
    });
    try {
      await rememberSize(payload, doc, variant.variant, optimized.buffer.length);
    } catch {
      // حجم در سند اگر نماند، دفترچهٔ ابزار باز هم این فایل را انجام‌شده می‌شناسد.
    }
    const saved = before - optimized.buffer.length;
    await writeLedger(payload, {
      media_id: doc.id,
      variant: variant.variant,
      url: variant.url,
      label,
      source_bytes: before,
      output_bytes: optimized.buffer.length,
      saved_bytes: saved,
      status: "optimized",
      note: optimized.note,
    });
    return { ...base, before, after: optimized.buffer.length, saved, status: "optimized", note: optimized.note };
  } catch (error) {
    const note = error instanceof Error ? error.message : "بهینه‌سازی این فایل ناموفق بود.";
    await writeLedger(payload, {
      media_id: doc.id,
      variant: variant.variant,
      url: variant.url,
      label,
      source_bytes: variant.filesize || 0,
      output_bytes: variant.filesize || 0,
      saved_bytes: 0,
      status: "failed",
      note: note.slice(0, 280),
    }).catch(() => undefined);
    return { ...base, status: "failed", note };
  }
}
