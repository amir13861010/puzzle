import { sql } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import { ensureMonitoringTable } from "./schema";

export type SeoIssue = {
  level: "bad" | "warn" | "ok";
  message: string;
  href?: string;
};

export type MonitoringReport = {
  generatedAt: string;
  error?: string;
  seo: {
    score: number;
    issues: SeoIssue[];
    counts: { publishedPosts: number; drafts: number; products: number; courses: number; pendingComments: number };
  };
  speed: {
    requests: number;
    serverAvg: number | null;
    serverP95: number | null;
    slowest: { path: string; avg: number; count: number }[];
    vitals: { metric: string; label: string; unit: string; avg: number | null; count: number; good: number; poor: number }[];
  };
  database: {
    count: number;
    avg: number | null;
    p95: number | null;
    total: number;
    slowest: number[];
  };
  load: {
    hours: { label: string; count: number }[];
    topPaths: { path: string; count: number }[];
  };
};

type Row = {
  kind: string;
  path: string | null;
  duration_ms: number | null;
  metric: string | null;
  value: number | null;
  created_at: string | Date;
};

const VITALS = [
  { metric: "lcp", label: "LCP", unit: "ms", good: 2500, poor: 4000 },
  { metric: "inp", label: "INP", unit: "ms", good: 200, poor: 500 },
  { metric: "cls", label: "CLS", unit: "", good: 0.1, poor: 0.25 },
  { metric: "ttfb", label: "TTFB", unit: "ms", good: 800, poor: 1800 },
  { metric: "fcp", label: "FCP", unit: "ms", good: 1800, poor: 3000 },
] as const;

function percentile(values: number[], p: number) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[index];
}

function average(values: number[]) {
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

function textLength(value: unknown) {
  return typeof value === "string" ? value.trim().length : 0;
}

function metaOf(doc: unknown) {
  const meta = (doc as { meta?: { title?: string | null; description?: string | null; image?: unknown } }).meta;
  return meta || {};
}

export async function loadMonitoringReport(payload: Payload): Promise<MonitoringReport> {
  const [seo, performance] = await Promise.all([
    loadSeo(payload),
    loadPerformance(payload),
  ]);
  return {
    generatedAt: new Date().toISOString(),
    seo,
    ...performance,
  };
}

async function loadSeo(payload: Payload): Promise<MonitoringReport["seo"]> {
  const [settings, posts, products, courses, media, comments] = await Promise.all([
    payload.findGlobal({ slug: "seo-settings" as never }).catch(() => null),
    payload.find({ collection: "posts", depth: 0, limit: 200, pagination: false }),
    payload.find({ collection: "products", depth: 0, limit: 200, pagination: false }),
    payload.find({ collection: "courses", depth: 0, limit: 200, pagination: false }),
    payload.find({ collection: "media", depth: 0, limit: 200, pagination: false, sort: "-createdAt" }),
    payload.find({ collection: "comments", depth: 0, limit: 1, where: { approved: { equals: false } } }),
  ]);

  const issues: SeoIssue[] = [];
  const seoSettings = (settings || {}) as Record<string, unknown>;
  const title = textLength(seoSettings.title);
  const description = textLength(seoSettings.description);
  if (!seoSettings.allowIndexing) issues.push({ level: "bad", message: "نمایه‌سازی سایت خاموش است.", href: "/admin/globals/seo-settings" });
  if (title < 15 || title > 65) issues.push({ level: "warn", message: `عنوان پیش‌فرض ${title} حرف است. بازه مناسب حدود ۱۵ تا ۶۰ حرف است.`, href: "/admin/globals/seo-settings" });
  if (description < 50 || description > 170) issues.push({ level: "warn", message: `توضیح پیش‌فرض ${description} حرف است. بازه مناسب حدود ۵۰ تا ۱۶۰ حرف است.`, href: "/admin/globals/seo-settings" });
  if (!seoSettings.ogImage) issues.push({ level: "warn", message: "تصویر پیش‌فرض اشتراک‌گذاری تنظیم نشده.", href: "/admin/globals/seo-settings" });
  if (typeof seoSettings.siteUrl === "string" && !seoSettings.siteUrl.startsWith("https://")) {
    issues.push({ level: "bad", message: "آدرس سایت باید با https شروع شود.", href: "/admin/globals/seo-settings" });
  }

  let publishedPosts = 0;
  let drafts = 0;
  for (const post of posts.docs) {
    const doc = post as { id: string; title?: string; status?: string; excerpt?: string | null; coverImage?: unknown; slug?: string };
    const meta = metaOf(doc);
    const href = `/admin/collections/posts/${doc.id}`;
    if (doc.status === "published") publishedPosts += 1;
    else drafts += 1;
    if (doc.status !== "published") continue;
    if (!doc.coverImage) issues.push({ level: "warn", message: `مقاله «${doc.title}» تصویر اصلی ندارد.`, href });
    if (textLength(doc.excerpt) < 40) issues.push({ level: "warn", message: `خلاصه مقاله «${doc.title}» کوتاه یا خالی است.`, href });
    if (textLength(meta.title) === 0) issues.push({ level: "warn", message: `عنوان متا برای «${doc.title}» خالی است.`, href });
    if (textLength(meta.description) === 0 && textLength(doc.excerpt) === 0) {
      issues.push({ level: "bad", message: `توضیح سئو برای «${doc.title}» وجود ندارد.`, href });
    }
    if (textLength(meta.title) > 65) issues.push({ level: "warn", message: `عنوان متای «${doc.title}» بلند است.`, href });
  }

  for (const product of products.docs) {
    const doc = product as { id: string; name?: string; description?: string | null; image?: unknown };
    const href = `/admin/collections/products/${doc.id}`;
    if (!doc.image) issues.push({ level: "warn", message: `محصول «${doc.name}» تصویر ندارد.`, href });
    if (textLength(doc.description) < 40) issues.push({ level: "warn", message: `توضیح محصول «${doc.name}» کوتاه است.`, href });
    if (textLength(metaOf(doc).description) === 0) issues.push({ level: "warn", message: `توضیح متای «${doc.name}» خالی است.`, href });
  }

  for (const course of courses.docs) {
    const doc = course as { id: string; title_fa?: string; description?: string | null; image?: unknown; image_media?: unknown };
    const href = `/admin/collections/courses/${doc.id}`;
    if (!doc.image_media && textLength(doc.image) === 0) issues.push({ level: "warn", message: `دوره «${doc.title_fa}» تصویر ندارد.`, href });
    if (textLength(doc.description) < 40) issues.push({ level: "warn", message: `توضیح دوره «${doc.title_fa}» کوتاه است.`, href });
  }

  const missingAlt = media.docs.filter((item) => textLength((item as { alt?: string | null }).alt) === 0).length;
  if (missingAlt > 0) issues.push({ level: "warn", message: `${missingAlt} فایل رسانه در نمونه اخیر متن جایگزین ندارد.`, href: "/admin/collections/media" });
  if (comments.totalDocs > 0) issues.push({ level: "warn", message: `${comments.totalDocs} نظر منتظر تایید است.`, href: "/admin/collections/comments" });
  if (issues.length === 0) issues.push({ level: "ok", message: "مورد مهمی در سئوی محتوا پیدا نشد." });

  const penalty = issues.reduce((sum, issue) => sum + (issue.level === "bad" ? 12 : issue.level === "warn" ? 4 : 0), 0);
  return {
    score: Math.max(0, 100 - penalty),
    issues: issues.slice(0, 40),
    counts: {
      publishedPosts,
      drafts,
      products: products.totalDocs,
      courses: courses.totalDocs,
      pendingComments: comments.totalDocs,
    },
  };
}

async function loadPerformance(payload: Payload): Promise<Pick<MonitoringReport, "speed" | "database" | "load" | "error">> {
  const empty = emptyPerformance();
  try {
    await ensureMonitoringTable(payload);
    const db = (payload.db as { drizzle?: { execute: (query: ReturnType<typeof sql>) => Promise<unknown> } }).drizzle;
    if (!db) return { ...empty, error: "اتصال دیتابیس برای خواندن نمونه‌ها در دسترس نیست." };
    const result = await db.execute(sql`
      SELECT kind, path, duration_ms, metric, value, created_at
      FROM monitoring_samples
      WHERE created_at > now() - interval '24 hours'
      ORDER BY created_at DESC
      LIMIT 4000
    `);
    const rows = (Array.isArray(result) ? result : ((result as { rows?: Row[] }).rows ?? [])) as Row[];
    return summarize(rows);
  } catch (error) {
    return { ...empty, error: error instanceof Error ? error.message : "خواندن نمونه‌های سرعت ناموفق بود." };
  }
}

function emptyPerformance(): Pick<MonitoringReport, "speed" | "database" | "load"> {
  return {
    speed: {
      requests: 0,
      serverAvg: null,
      serverP95: null,
      slowest: [],
      vitals: VITALS.map((item) => ({ ...item, avg: null, count: 0, good: item.good, poor: item.poor })),
    },
    database: { count: 0, avg: null, p95: null, total: 0, slowest: [] },
    load: { hours: [], topPaths: [] },
  };
}

function summarize(rows: Row[]): Pick<MonitoringReport, "speed" | "database" | "load"> {
  const requestTimes: number[] = [];
  const queryTimes: number[] = [];
  const byPath = new Map<string, { total: number; count: number }>();
  const pathHits = new Map<string, number>();
  const vitalValues = new Map<string, number[]>();
  const hourCounts = new Map<number, number>();

  for (const row of rows) {
    const created = new Date(row.created_at);
    const hour = Date.UTC(created.getUTCFullYear(), created.getUTCMonth(), created.getUTCDate(), created.getUTCHours());
    if (row.kind === "vital" && row.metric === "ttfb") {
      hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);
      if (row.path) pathHits.set(row.path, (pathHits.get(row.path) || 0) + 1);
    }
    if (row.kind === "request" && row.duration_ms != null) {
      requestTimes.push(row.duration_ms);
      const path = row.path || "/";
      const current = byPath.get(path) || { total: 0, count: 0 };
      current.total += row.duration_ms;
      current.count += 1;
      byPath.set(path, current);
      pathHits.set(path, (pathHits.get(path) || 0) + 1);
    }
    if (row.kind === "query" && row.duration_ms != null) queryTimes.push(row.duration_ms);
    if (row.kind === "vital" && row.metric && row.value != null) {
      const list = vitalValues.get(row.metric) || [];
      list.push(Number(row.value));
      vitalValues.set(row.metric, list);
    }
  }

  const now = Date.now();
  const hours = Array.from({ length: 12 }, (_, index) => {
    const time = new Date(now - (11 - index) * 60 * 60 * 1000);
    const bucket = Date.UTC(time.getUTCFullYear(), time.getUTCMonth(), time.getUTCDate(), time.getUTCHours());
    return {
      label: time.toLocaleTimeString("fa-IR", { hour: "2-digit", timeZone: "Asia/Tehran" }),
      count: hourCounts.get(bucket) || 0,
    };
  });

  return {
    speed: {
      requests: vitalValues.get("ttfb")?.length || requestTimes.length,
      serverAvg: average(requestTimes),
      serverP95: percentile(requestTimes, 95),
      slowest: [...byPath.entries()]
        .map(([path, item]) => ({
          path: path === "server" ? "زمان پاسخ سرور" : path,
          avg: Math.round(item.total / item.count),
          count: item.count,
        }))
        .sort((a, b) => b.avg - a.avg)
        .slice(0, 6),
      vitals: VITALS.map((item) => {
        const values = vitalValues.get(item.metric) || [];
        return { metric: item.metric, label: item.label, unit: item.unit, avg: average(values), count: values.length, good: item.good, poor: item.poor };
      }),
    },
    database: {
      count: queryTimes.length,
      avg: average(queryTimes),
      p95: percentile(queryTimes, 95),
      total: Math.round(queryTimes.reduce((sum, value) => sum + value, 0)),
      slowest: [...queryTimes].sort((a, b) => b - a).slice(0, 6),
    },
    load: {
      hours,
      topPaths: [...pathHits.entries()]
        .map(([path, count]) => ({ path: path === "server" ? "زمان پاسخ سرور" : path, count }))
        .filter((item) => item.path !== "زمان پاسخ سرور")
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
    },
  };
}
