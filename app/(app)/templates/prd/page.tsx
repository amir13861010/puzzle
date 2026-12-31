import ToolPageShell from "@/components/tools/ToolPageShell";
import TemplateWorkbench from "@/components/tools/TemplateWorkbench";
import { breadcrumbListJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { PRD_CONTENT } from "@/lib/templates-data";
import { buildToolMetadata, CANONICAL_ORIGIN, webApplicationJsonLd } from "@/lib/templates-seo";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata = buildToolMetadata({
  title: PRD_CONTENT.metaTitle,
  description: PRD_CONTENT.metaDescription,
  path: PRD_CONTENT.path,
  keywords: PRD_CONTENT.keywords,
});

export default function PrdTemplatePage() {
  const breadcrumbs = [
    { label: "خانه", href: "/" },
    { label: "تمپلیت‌ها", href: "/templates" },
    { label: "تمپلیت PRD", href: PRD_CONTENT.path },
  ];

  const schemas = [
    webApplicationJsonLd({
      name: PRD_CONTENT.title,
      description: PRD_CONTENT.metaDescription,
      path: PRD_CONTENT.path,
    }),
    faqPageJsonLd(PRD_CONTENT.faqs),
    breadcrumbListJsonLd(
      breadcrumbs.map((b) => ({ name: b.label, url: b.href })),
      CANONICAL_ORIGIN,
    ),
  ];

  return (
    <ToolPageShell
      code={PRD_CONTENT.code}
      title={PRD_CONTENT.title}
      subtitle={PRD_CONTENT.subtitle}
      watermarkEn={PRD_CONTENT.watermarkEn}
      watermarkFa={PRD_CONTENT.watermarkFa}
      breadcrumbs={breadcrumbs}
      badges={["مثال واقعی BNPL", "قالب خالی استاندارد", "کپی یک‌کلیک Markdown / Notion"]}
      schemas={schemas}
      faqs={PRD_CONTENT.faqs}
      faqTitle="سوالات متداول درباره نوشتن PRD"
      ticketLocation="template_prd"
      ctaCards={[
        {
          eyebrow: "COMMUNITY // CLUB",
          title: "بازبینی PRD با مدیران محصول در باشگاه",
          description:
            "عضویت در باشگاه مدیران محصول جوان و شرکت در کارگاه‌های عملی تحلیل کیس‌های واقعی بازار ایران.",
          href: "/club",
          ctaLabel: "آشنایی با باشگاه",
          accent: true,
        },
        {
          eyebrow: "MENTORSHIP // COACHING",
          title: "جلسه کوچینگ اختصاصی پازل",
          description:
            "اگر روی سند محصول فیچر مهمی کار می‌کنید و نظر تخصصی می‌خواهید، جلسه یک‌به‌یک با کوچ‌های پازل رزرو کنید.",
          href: "/coaching",
          ctaLabel: "رزرو کوچینگ اختصاصی",
        },
        {
          eyebrow: "GUIDE // PRODUCT",
          title: "مسیر شغلی و ابزارهای مدیر محصول",
          description:
            "مرور مهارت‌های پایه مدیریت محصول از کشف نیاز کاربر تا نوشتن مستندات شفاف برای تیم فنی.",
          href: "/product",
          ctaLabel: "مطالعه راهنما",
        },
      ]}
    >
      <TemplateWorkbench content={PRD_CONTENT} />
    </ToolPageShell>
  );
}
