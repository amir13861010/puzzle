import ToolPageShell from "@/components/tools/ToolPageShell";
import RoadmapWorkbench from "@/components/tools/RoadmapWorkbench";
import { breadcrumbListJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { ROADMAP_CONTENT } from "@/lib/templates-data";
import { buildToolMetadata, CANONICAL_ORIGIN, webApplicationJsonLd } from "@/lib/templates-seo";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata = buildToolMetadata({
  title: ROADMAP_CONTENT.metaTitle,
  description: ROADMAP_CONTENT.metaDescription,
  path: ROADMAP_CONTENT.path,
  keywords: ROADMAP_CONTENT.keywords,
});

export default function RoadmapTemplatePage() {
  const breadcrumbs = [
    { label: "خانه", href: "/" },
    { label: "تمپلیت‌ها", href: "/templates" },
    { label: "نقشه راه Now / Next / Later", href: ROADMAP_CONTENT.path },
  ];

  const schemas = [
    webApplicationJsonLd({
      name: ROADMAP_CONTENT.title,
      description: ROADMAP_CONTENT.metaDescription,
      path: ROADMAP_CONTENT.path,
    }),
    faqPageJsonLd(ROADMAP_CONTENT.faqs),
    breadcrumbListJsonLd(
      breadcrumbs.map((b) => ({ name: b.label, url: b.href })),
      CANONICAL_ORIGIN,
    ),
  ];

  return (
    <ToolPageShell
      code={ROADMAP_CONTENT.code}
      title={ROADMAP_CONTENT.title}
      subtitle={ROADMAP_CONTENT.subtitle}
      watermarkEn={ROADMAP_CONTENT.watermarkEn}
      watermarkFa={ROADMAP_CONTENT.watermarkFa}
      breadcrumbs={breadcrumbs}
      badges={["الگوی Now / Next / Later", "مثال واقعی تیم محصول", "کپی Markdown / Notion"]}
      schemas={schemas}
      faqs={ROADMAP_CONTENT.faqs}
      faqTitle="سوالات متداول درباره نقشه راه محصول"
      ticketLocation="template_roadmap"
      ctaCards={[
        {
          eyebrow: "COMMUNITY // CLUB",
          title: "باشگاه مدیران محصول جوان",
          description:
            "تجربه هم‌فکری با مدیران محصول باتجربه برای تصمیم‌گیری درباره اولویت‌های Now و Next.",
          href: "/club",
          ctaLabel: "آشنایی با باشگاه",
          accent: true,
        },
        {
          eyebrow: "MENTORSHIP // COACHING",
          title: "کوچینگ اختصاصی نقشه راه",
          description:
            "جلسه تخصصی با منتورهای پازل برای دفاع از نقشه راه محصول مقابل مدیران ارشد و سرمایه‌گذاران.",
          href: "/coaching",
          ctaLabel: "رزرو جلسه کوچینگ",
        },
        {
          eyebrow: "TOOL // RICE",
          title: "جدول اولویت‌بندی RICE پازل",
          description:
            "قبل از چیدن ستون‌های Now و Next، ایده‌های بک‌لاگ را با ماتریس عددی RICE مقایسه کنید.",
          href: "/tools/rice",
          ctaLabel: "باز کردن جدول RICE",
        },
      ]}
    >
      <RoadmapWorkbench content={ROADMAP_CONTENT} />
    </ToolPageShell>
  );
}
