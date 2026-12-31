import ToolPageShell from "@/components/tools/ToolPageShell";
import TemplateWorkbench from "@/components/tools/TemplateWorkbench";
import { breadcrumbListJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { OKR_CONTENT } from "@/lib/templates-data";
import { buildToolMetadata, CANONICAL_ORIGIN, webApplicationJsonLd } from "@/lib/templates-seo";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata = buildToolMetadata({
  title: OKR_CONTENT.metaTitle,
  description: OKR_CONTENT.metaDescription,
  path: OKR_CONTENT.path,
  keywords: OKR_CONTENT.keywords,
});

export default function OkrTemplatePage() {
  const breadcrumbs = [
    { label: "خانه", href: "/" },
    { label: "تمپلیت‌ها", href: "/templates" },
    { label: "تمپلیت OKR", href: OKR_CONTENT.path },
  ];

  const schemas = [
    webApplicationJsonLd({
      name: OKR_CONTENT.title,
      description: OKR_CONTENT.metaDescription,
      path: OKR_CONTENT.path,
    }),
    faqPageJsonLd(OKR_CONTENT.faqs),
    breadcrumbListJsonLd(
      breadcrumbs.map((b) => ({ name: b.label, url: b.href })),
      CANONICAL_ORIGIN,
    ),
  ];

  return (
    <ToolPageShell
      code={OKR_CONTENT.code}
      title={OKR_CONTENT.title}
      subtitle={OKR_CONTENT.subtitle}
      watermarkEn={OKR_CONTENT.watermarkEn}
      watermarkFa={OKR_CONTENT.watermarkFa}
      breadcrumbs={breadcrumbs}
      badges={["مثال فصلی واقعی", "قالب خالی استاندارد", "کپی یک‌کلیک Markdown / Notion"]}
      schemas={schemas}
      faqs={OKR_CONTENT.faqs}
      faqTitle="سوالات متداول درباره تنظیم OKR محصول"
      ticketLocation="template_okr"
      ctaCards={[
        {
          eyebrow: "COMMUNITY // CLUB",
          title: "یادگیری هدف‌گذاری محصول در باشگاه",
          description:
            "در باشگاه مدیران محصول جوان با تمرین‌های واقعی روی هم‌راستایی OKR تیم‌های محصول و رشد کار می‌کنیم.",
          href: "/club",
          ctaLabel: "ورود به صفحه باشگاه",
          accent: true,
        },
        {
          eyebrow: "MENTORSHIP // COACHING",
          title: "بازبینی OKR فصل با کوچ پازل",
          description:
            "چک کردن نتایج کلیدی و شاخص‌های محافظ تیم قبل از شروع فصل جدید در جلسات کوچینگ یک‌به‌یک.",
          href: "/coaching",
          ctaLabel: "هماهنگی جلسه کوچینگ",
        },
        {
          eyebrow: "COURSE // BUSINESS",
          title: "دوره بیزینس و متریک‌های رشد",
          description:
            "چطور هدف‌های فصلی محصول را به سودآوری، نگهداشت و رشد پایدار کسب‌وکار متصل کنیم.",
          href: "/courses/business",
          ctaLabel: "مشاهده دوره بیزینس",
        },
      ]}
    >
      <TemplateWorkbench content={OKR_CONTENT} />
    </ToolPageShell>
  );
}
