import { canonicalCourseSlug } from "./courses";

export type LlmsLinkItem = {
  label: string;
  url: string;
};

export type LlmsInput = {
  siteUrl?: string;
  courses?: Array<{ slug?: string | null; title_fa?: string | null }>;
  products?: Array<{ id?: string | number | null; name?: string | null }>;
  posts?: Array<{ slug?: string | null; title?: string | null }>;
};

const DEFAULT_SITE_URL = "https://www.puzzleio.ir";

const FALLBACK_COURSES: LlmsLinkItem[] = [
  {
    label: "بازی کسب‌وکار؛ از شروع تا سودآوری (نگاه ویژه به بیزینس و کسب‌وکار)",
    url: `${DEFAULT_SITE_URL}/courses/business`,
  },
  {
    label: "بوت‌کمپ ۱۲ ماژول مدیریت محصول (پروژه‌محور + پورتفولیو)",
    url: `${DEFAULT_SITE_URL}/courses/bootcamp`,
  },
];

const FALLBACK_PRODUCTS: LlmsLinkItem[] = [
  {
    label: "مداد آینده پازل",
    url: `${DEFAULT_SITE_URL}/store/815d2cd2-7e86-459f-b11e-428621c3c1b5`,
  },
  {
    label: "مداد آینده پازل (سری ویژه)",
    url: `${DEFAULT_SITE_URL}/store/1ae50450-d7b7-4153-8790-789524c62630`,
  },
  {
    label: "مداد آینده پازل (نسخه یادبود)",
    url: `${DEFAULT_SITE_URL}/store/73fdf49b-eedc-4938-9405-50d0723e976c`,
  },
];

const FALLBACK_POSTS: LlmsLinkItem[] = [
  {
    label: "مصاحبه دستیار مدیر محصول (APM): راهنمای کامل ۳۵ سوال واقعی از زبان مصاحبه‌کننده",
    url: `${DEFAULT_SITE_URL}/apm-interview-questions`,
  },
  {
    label: "وظایف دستیار مدیر محصول (APM) چیست؟ راهنمای جامع + AI و حقوق",
    url: `${DEFAULT_SITE_URL}/APM`,
  },
  {
    label: "ساخت ایجنت هوش مصنوعی با OpenBot و MCP (راهنمای کامل)",
    url: `${DEFAULT_SITE_URL}/openbot`,
  },
  {
    label: "پروتکل MCP چیست و چطور به کار مدیر محصول می‌آید؟",
    url: `${DEFAULT_SITE_URL}/MCP`,
  },
  {
    label: "مدیریت محصول چیست و چطور وارد آن شویم؟",
    url: `${DEFAULT_SITE_URL}/product`,
  },
  {
    label: "تله ۸۶ درصدی هوش مصنوعی در تصمیم‌گیری مدیران محصول",
    url: `${DEFAULT_SITE_URL}/86`,
  },
];

function cleanLabel(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function formatSection(title: string, items: LlmsLinkItem[]): string {
  const lines = items.map((item) => `- ${cleanLabel(item.label)}: ${item.url}`);
  return `## ${title}\n${lines.join("\n")}`;
}

export function buildLlmsTxt(input: LlmsInput = {}): string {
  const base = (input.siteUrl || DEFAULT_SITE_URL).replace(/\/$/, "");

  const mainPages: LlmsLinkItem[] = [
    { label: "صفحه اصلی", url: `${base}/` },
    { label: "دوره‌ها", url: `${base}/courses` },
    { label: "باشگاه", url: `${base}/club` },
    { label: "پازل", url: `${base}/puzzle` },
    { label: "فروشگاه", url: `${base}/store` },
    { label: "مجله", url: `${base}/blog` },
    { label: "کوچ اختصاصی", url: `${base}/coaching` },
    { label: "درباره ما", url: `${base}/about` },
    { label: "تماس با ما", url: `${base}/contact` },
  ];

  const coursesFromCms: LlmsLinkItem[] = (input.courses || [])
    .filter((course): course is { slug: string; title_fa?: string | null } => Boolean(course.slug))
    .map((course) => {
      const slug = canonicalCourseSlug(course.slug);
      return {
        label: course.title_fa?.trim() || slug,
        url: `${base}/courses/${encodeURIComponent(slug)}`,
      };
    });

  const productsFromCms: LlmsLinkItem[] = (input.products || [])
    .filter(
      (product): product is { id: string | number; name?: string | null } =>
        product.id !== undefined && product.id !== null,
    )
    .map((product) => ({
      label: product.name?.trim() || String(product.id),
      url: `${base}/store/${encodeURIComponent(String(product.id))}`,
    }));

  const postsFromCms: LlmsLinkItem[] = (input.posts || [])
    .filter((post): post is { slug: string; title?: string | null } => Boolean(post.slug))
    .map((post) => ({
      label: post.title?.trim() || post.slug,
      url: `${base}/${encodeURIComponent(post.slug)}`,
    }));

  const courses = coursesFromCms.length > 0 ? coursesFromCms : FALLBACK_COURSES;
  const products = productsFromCms.length > 0 ? productsFromCms : FALLBACK_PRODUCTS;
  const posts = postsFromCms.length > 0 ? postsFromCms : FALLBACK_POSTS;

  return [
    "# پازل — باشگاه مدیران محصول جوان",
    "> پازل جامعه‌ای برای مدیران محصول، دیزاینرها و سازندگان جسور است؛ با دوره‌ها، برنامه‌های باشگاهی، محتوای آموزشی و فروشگاه.",
    formatSection("صفحات اصلی", mainPages),
    formatSection("دوره‌ها", courses),
    formatSection("محصولات فروشگاه", products),
    formatSection("مقاله‌های مرجع و تخصصی", posts),
    [
      "## درباره محتوا",
      "- محتوای دوره‌ها، محصولات، گالری، مربیان، همکاران و نظرات از سامانه مدیریت محتوای پازل ارائه می‌شود.",
      "- محتوای وبلاگ و اطلاعات دوره‌ها ممکن است به‌مرور به‌روزرسانی شوند؛ برای اطلاعات فعلی، صفحات همان بخش را ببینید.",
      "- زبان اصلی وب‌سایت فارسی است.",
    ].join("\n"),
    `## نقشه سایت\n- ${base}/sitemap.xml`,
    "## محدودیت‌ها\n- پنل مدیریت و API عمومی برای مرور محتوا در نظر گرفته نشده‌اند.",
  ].join("\n\n") + "\n";
}
