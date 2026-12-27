import type { Payload } from "payload";
import { canonicalCourseSlug } from "@/lib/courses";
import { absoluteUrl, buildReport, extractAssets, extractSections, pageLevel, pageReason, sectionNote } from "./analyze";
import type { PageProbe, SectionProbe, SpeedProgress } from "./types";

const STATIC_PAGES = [
  { path: "/", title: "خانه" },
  { path: "/courses", title: "دوره‌ها" },
  { path: "/puzzle", title: "پازل" },
  { path: "/club", title: "باشگاه" },
  { path: "/store", title: "فروشگاه" },
  { path: "/about", title: "درباره" },
  { path: "/contact", title: "تماس" },
];

type Target = { path: string; title: string };

async function targets(payload: Payload): Promise<Target[]> {
  const pages = [...STATIC_PAGES];
  const [posts, courses, products] = await Promise.all([
    payload.find({ collection: "posts", depth: 0, limit: 2, where: { status: { equals: "published" } } }).catch(() => null),
    payload.find({ collection: "courses", depth: 0, limit: 1 }).catch(() => null),
    payload.find({ collection: "products", depth: 0, limit: 1 }).catch(() => null),
  ]);
  for (const post of posts?.docs || []) {
    const slug = (post as { slug?: string; title?: string }).slug;
    if (slug) pages.push({ path: `/${slug}`, title: (post as { title?: string }).title || slug });
  }
  for (const course of courses?.docs || []) {
    const slug = (course as { slug?: string; title_fa?: string }).slug;
    if (slug) pages.push({ path: `/courses/${canonicalCourseSlug(slug)}`, title: (course as { title_fa?: string }).title_fa || slug });
  }
  for (const product of products?.docs || []) {
    const doc = product as { id?: string; name?: string };
    if (doc.id) pages.push({ path: `/store/${doc.id}`, title: doc.name || "محصول" });
  }
  return pages.slice(0, 11);
}

async function assetSize(url: string) {
  try {
    const head = await fetch(url, { method: "HEAD", cache: "no-store", redirect: "follow", signal: AbortSignal.timeout(2500) });
    const length = Number(head.headers.get("content-length"));
    if (Number.isFinite(length) && length > 0) return length;
  } catch {
    return 0;
  }
  try {
    const ranged = await fetch(url, {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(400),
      headers: { range: "bytes=0-0" },
    });
    const total = Number((ranged.headers.get("content-range") || "").split("/")[1]);
    await ranged.body?.cancel();
    return Number.isFinite(total) && total > 0 ? total : 0;
  } catch {
    return 0;
  }
}

async function probePage(origin: string, target: Target, sizesCache: Map<string, Promise<number>>): Promise<{ page: PageProbe; sections: SectionProbe[] }> {
  const started = performance.now();
  try {
    const response = await fetch(new URL(target.path, origin), {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: { accept: "text/html", "user-agent": "PuzzleSpeedTool" },
    });
    const html = await response.text();
    const ms = Math.round(performance.now() - started);
    const type = response.headers.get("content-type") || "";
    if (!response.ok || !type.includes("html")) {
      return {
        page: {
          ...emptyPage(target, ms, response.status),
          level: "fail",
          reason: pageReason(ms, 0, true),
        },
        sections: [],
      };
    }
    const assets = extractAssets(html);
    const rawSections = target.path === "/" ? extractSections(html) : [];
    const unique = [...new Set([...assets.videos, ...assets.images].map((src) => absoluteUrl(origin, src)).filter((src): src is string => Boolean(src)))].slice(0, 8);
    const sizes = await Promise.all(unique.map(async (url) => [url, await cachedSize(sizesCache, url)] as const));
    const sizeOf = new Map(sizes);
    const assetBytes = [...sizeOf.values()].reduce((sum, size) => sum + size, 0);
    const htmlBytes = Buffer.byteLength(html);
    const totalBytes = htmlBytes + assetBytes;
    const sections = rawSections.map((section, index) => {
      const urls = [...section.videos, ...section.images].map((src) => absoluteUrl(origin, src)).filter((src): src is string => Boolean(src));
      const sectionAssets = urls.reduce((sum, url) => sum + (sizeOf.get(url) || 0), 0);
      const probe: SectionProbe = {
        id: `${section.id}-${index}`,
        label: section.label,
        page: "خانه",
        htmlBytes: section.htmlBytes,
        assetBytes: sectionAssets,
        images: section.images.length,
        videos: section.videos.length,
        note: "",
      };
      probe.note = sectionNote(probe);
      return probe;
    });
    const level = pageLevel(ms, totalBytes);
    return {
      page: {
        path: target.path,
        title: target.title,
        ok: true,
        status: response.status,
        ms,
        htmlBytes:: htmlBytes,
        assetBytes,
        totalBytes,
        images: assets.images.length,
        scripts: assets.scripts,
        videos: assets.videos.length,
        cache: response.headers.get("x-vercel-cache"),
        level,
        reason: pageReason(ms, totalBytes, false),
      },
      sections,
    };
  } catch {
    const ms = Math.round(performance.now() - started);
    return { page: { ...emptyPage(target, ms, 0), level: "fail", reason: pageReason(ms, 0, true) }, sections: [] };
  }
}

function cachedSize(cache: Map<string, Promise<number>>, url: string) {
  const existing = cache.get(url);
  if (existing) return existing;
  const pending = assetSize(url);
  cache.set(url, pending);
  return pending;
}

function emptyPage(target: Target, ms: number, status: number): PageProbe {
  return {
    path: target.path,
    title: target.title,
    ok: false,
    status,
    ms,
    htmlBytes: 0,
    assetBytes: 0,
    totalBytes: 0,
    images: 0,
    scripts: 0,
    videos: 0,
    cache: null,
    level: "fail",
    reason: "",
  };
}

export async function runSpeedTest(input: {
  origin: string;
  payload: Payload;
  onProgress?: (event: SpeedProgresss ) => void;
}) {
  const payload = await getPayloadClient();
  const pages = await targets(input.payload);
  const probed: PageProbe[] = [];
  const sections: SectionProbe[] = [];
  const sizesCache = new Map<string, Promise<number>>();
  for (let index = 0; index < pages.length; index += 1) {
    const target = pages[index];
    input.onProgress?.({ type: "progress", index, total: pages.length, path: target.path, title: target.title, state: "start" });
    const result = await probePage(input.origin, target, sizesCache);
    probed.push(result.page);
    sections.push(...result.sections);
    input.onProgress?.({
      type: "progress",
      index,
      total: pages.length,
      path: target.path,
      title: target.title,
      state: "done",
      ms: result.page.ms,
      level: result.page.level,
    });
  }
  return buildReport({ origin: input.origin, pages: probed, sections });
}
