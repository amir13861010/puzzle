import type { PageProbe, SectionProbe, SpeedLevel, SpeedReport } from "./types";

const SECTION_LABELS: Record<string, string> = {
  hero: "هیرو",
  events: "گالری رویدادها",
  books: "گالری کتاب‌ها",
  course: "دوره",
  product: "محصول",
  coaching: "کوچینگ",
  tribute: "یادبود",
  head_coach: "مربی اصلی",
  coaches: "مربی‌ها",
  testimonials: "نظرها",
  partners: "همکاران",
  faq: "سوال‌های پرتکرار",
};

export type RawSection = {
  id: string;
  label: string;
  htmlBytes: number;
  images: string[];
  videos: string[];
};

export function pageLevel(ms: number, bytes: number): SpeedLevel {
  if (ms >= 1800 || bytes >= 2_500_000) return "slow";
  if (ms >= 800 || bytes >= 1_200_000) return "ok";
  return "fast";
}

export function pageReason(ms: number, bytes: number, failed: boolean) {
  if (failed) return "صفحه باز نشد.";
  const slowServer = ms >= 800 && bytes < 400_000;
  const heavy = bytes >= 1_200_000;
  if (slowServer && heavy) return "هم پاسخ سرور دیر است و هم حجم صفحه زیاد است.";
  if (slowServer) return "حجم کم است، ولی خود پاسخ سرور طول کشیده.";
  if (heavy) return "حجم صفحه بالاست و بخش زیادی از کندی از فایل‌ها می‌آید.";
  if (ms >= 800) return "زمان باز شدن از حد راحت بیشتر است.";
  return "در بازه مناسب است.";
}

export function extractAssets(html: string) {
  const images = [...html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map((match) => match[1]);
  const videos = [...html.matchAll(/<(?:video|source)\b[^>]*\bsrc=["']([^"']+)["']/gi)].map((match) => match[1]);
  const scripts = (html.match(/<script\b/gi) || []).length;
  return { images, videos, scripts };
}

export function extractSections(html: string): RawSection[] {
  const marks = [...html.matchAll(/data-speed-section=["']([a-z0-9_-]+)["']/gi)];
  return marks.map((mark, index) => {
    const start = mark.index ?? 0;
    const end = marks[index + 1]?.index ?? html.length;
    const slice = html.slice(start, Math.min(end, start + 250_000));
    const id = mark[1];
    return {
      id,
      label: SECTION_LABELS[id] || id,
      htmlBytes: end - start,
      images: [...slice.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map((item) => item[1]),
      videos: [...slice.matchAll(/<(?:video|source)\b[^>]*\bsrc=["']([^"']+)["']/gi)].map((item) => item[1]),
    };
  });
}

export function absoluteUrl(origin: string, src: string) {
  if (!src || src.startsWith("data:") || src.startsWith("blob:")) return null;
  try {
    return new URL(src, origin).href;
  } catch {
    return null;
  }
}

export function buildReport(input: {
  origin: string;
  pages: PageProbe[];
  sections: SectionProbe[];
}): SpeedReport {
  const okPages = input.pages.filter((page) => page.ok);
  const averageMs = okPages.length ? Math.round(okPages.reduce((sum, page) => sum + page.ms, 0) / okPages.length) : 0;
  const averageBytes = okPages.length ? Math.round(okPages.reduce((sum, page) => sum + page.totalBytes, 0) / okPages.length) : 0;
  const slowPages = input.pages
    .filter((page) => page.level === "slow" || page.level === "fail")
    .sort((a, b) => b.ms - a.ms || b.totalBytes - a.totalBytes);
  let score = 100;
  for (const page of input.pages) {
    if (page.level === "fail") score -= 18;
    else if (page.level === "slow") score -= 16;
    else if (page.level === "ok") score -= 5;
  }
  const heavySections = input.sections.filter((section) => section.assetBytes + section.htmlBytes >= 400_000 || section.videos > 0);
  score -= Math.min(20, heavySections.length * 4);
  score = Math.max(0, Math.min(100, score));

  const findings: string[] = [];
  if (slowPages.length === 0) findings.push("صفحه کندی در این اجرا دیده نشد.");
  else findings.push(`${slowPages.length} صفحه کند یا ناموفق بود: ${slowPages.map((page) => page.title).join("، ")}.`);
  findings.push(`میانگین باز شدن صفحه‌های سالم ${averageMs.toLocaleString("fa-IR")} میلی‌ثانیه و میانگین حجم ${formatBytes(averageBytes)} است.`);
  const hero = input.sections.find((section) => section.id.startsWith("hero"));
  if (hero && hero.videos > 0) findings.push(`سکشن هیرو ویدیو دارد و حدود ${formatBytes(hero.assetBytes + hero.htmlBytes)} از صفحه را سنگین می‌کند.`);
  const topSection = [...input.sections].sort((a, b) => b.assetBytes + b.htmlBytes - (a.assetBytes + a.htmlBytes))[0];
  if (topSection) findings.push(`سنگین‌ترین سکشن «${topSection.label}» در ${topSection.page} است.`);
  const cold = okPages.filter((page) => page.cache === "MISS").length;
  if (cold > 0) findings.push(`${cold} صفحه از کش لبه نیامده و پاسخ تازه‌شان ساخته شده.`);

  return {
    testedAt: new Date().toISOString(),
    origin: input.origin,
    score,
    label: score >= 85 ? "سریع" : score >= 65 ? "قابل قبول" : "کند",
    averageMs,
    averageBytes,
    pages: input.pages,
    slowPages,
    sections: [...input.sections].sort((a, b) => b.assetBytes + b.htmlBytes - (a.assetBytes + a.htmlBytes)).slice(0, 8),
    findings,
  };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes.toLocaleString("fa-IR")} بایت`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024).toLocaleString("fa-IR")} کیلوبایت`;
  return `${(bytes / (1024 * 1024)).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} مگابایت`;
}

export function sectionNote(section: Pick<SectionProbe, "videos" | "images" | "htmlBytes" | "assetBytes">) {
  if (section.videos > 0) return "ویدیو دارد و معمولاً بیشترین اثر را روی بارگذاری می‌گذارد.";
  if (section.images >= 6) return `${section.images.toLocaleString("fa-IR")} تصویر داخل این سکشن است.`;
  if (section.assetBytes >= 500_000) return "فایل‌های این سکشن حجیم‌اند.";
  if (section.htmlBytes >= 80_000) return "مارک‌آپ این سکشن طولانی است.";
  return "سهم متوسطی از صفحه دارد.";
}
