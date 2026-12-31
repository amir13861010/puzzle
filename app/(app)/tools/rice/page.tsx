import ToolPageShell from "@/components/tools/ToolPageShell";
import RiceCalculator from "@/components/tools/RiceCalculator";
import { breadcrumbListJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { RICE_FAQS } from "@/lib/templates-data";
import { buildToolMetadata, CANONICAL_ORIGIN, webApplicationJsonLd } from "@/lib/templates-seo";

export const dynamic = "force-static";
export const revalidate = 3600;

const PAGE_PATH = "/tools/rice";
const PAGE_TITLE = "جدول تعاملی اولویت‌بندی فیچر RICE";
const PAGE_DESCRIPTION =
  "محاسبه و مرتب‌سازی خودکار اولویت فیچرها با فرمول RICE (Reach × Impact × Confidence ÷ Effort)، افزودن و حذف ردیف و کپی خروجی جلسه تیم از پازل (باشگاه مدیران محصول جوان).";

export const metadata = buildToolMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  keywords: [
    "اولویت بندی RICE",
    "ماتریس RICE",
    "فرمول RICE مدیریت محصول",
    "اولویت بندی فیچر",
    "پازل",
    "باشگاه مدیران محصول جوان",
  ],
});

export default function RiceToolPage() {
  const breadcrumbs = [
    { label: "خانه", href: "/" },
    { label: "ابزارها", href: "/tools" },
    { label: "اولویت‌بندی RICE", href: PAGE_PATH },
  ];

  const schemas = [
    webApplicationJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      path: PAGE_PATH,
    }),
    faqPageJsonLd(RICE_FAQS),
    breadcrumbListJsonLd(
      breadcrumbs.map((b) => ({ name: b.label, url: b.href })),
      CANONICAL_ORIGIN,
    ),
  ];

  return (
    <ToolPageShell
      code="TOOL // 05"
      title="جدول تعاملی اولویت‌بندی RICE"
      subtitle="ابزار رایگان پازل (باشگاه مدیران محصول جوان) برای مقایسه شفاف ایده‌های بک‌لاگ. مقادیر Reach، Impact، Confidence و Effort را تغییر دهید تا امتیاز و ترتیب اولویت‌ها آنی به‌روز شود."
      watermarkEn="RICE"
      watermarkFa="اولویت‌بندی"
      breadcrumbs={breadcrumbs}
      badges={["مرتب‌سازی خودکار", "افزودن و حذف ردیف", "کپی خروجی برای جلسه تیم"]}
      schemas={schemas}
      faqs={RICE_FAQS}
      faqTitle="سوالات متداول درباره امتیازدهی RICE"
      ticketLocation="tool_rice"
      ctaCards={[
        {
          eyebrow: "GUIDE // PRODUCT",
          title: "مسیر و مهارت‌های مدیر محصول",
          description:
            "چطور اولویت‌بندی عددی را در کنار مصاحبه کاربری و استراتژی محصول به کار بگیریم؟ راهنمای جامع پازل را بخوانید.",
          href: "/product",
          ctaLabel: "مطالعه راهنمای مدیر محصول",
          accent: true,
        },
        {
          eyebrow: "CAREER // APM",
          title: "نقش و وظایف دستیار مدیر محصول (APM)",
          description:
            "آشنایی با یکی از مهم‌ترین وظایف APM در جلسات برنامه‌ریزی اسپرینت و پالایش بک‌لاگ.",
          href: "/APM",
          ctaLabel: "مشاهده راهنمای APM",
        },
        {
          eyebrow: "TEMPLATE // ROADMAP",
          title: "انتقال نتایج به نقشه راه Now / Next / Later",
          description:
            "فیچرهای برگزیده ماتریس RICE را در قالب نقشه راه شفاف برای تیم و مدیران تنظیم کنید.",
          href: "/templates/roadmap",
          ctaLabel: "باز کردن نقشه راه",
        },
      ]}
    >
      <RiceCalculator />
    </ToolPageShell>
  );
}
