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

export async function runMediaOptimize(input: { payload: Payload; onProgress?: (event: MediaOptimizeProgress) => void }): Promise<MediaOptimizeReport> {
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
      result = await optimizeOne(input.payload, doc, variant, label);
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

async function optimizeOne(payload: Payload, doc: Media, variant: Variant, label: string): Promise<MediaFileResult> {
  const id = `${doc.id}:${variant.variant}`;
  const base = { id, label, variant: variant.variant, before: variant.filesize || 0, after: variant.filesize || 0, saved: 0 };
  try {
    const response = await fetch(variant.url, { cache: "no-store", signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`دریافت فایل ناموفق بود (${response.status}).`);
    const input = Buffer.from(await response.arrayBuffer());
    const before = input.length;
    const mime = variant.mime || response.headers.get("content-type");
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
    const pathname = blobPath(variant.url);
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
