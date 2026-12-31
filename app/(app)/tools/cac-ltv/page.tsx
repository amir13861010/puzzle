import ToolPageShell from "@/components/tools/ToolPageShell";
import CacLtvCalculator from "@/components/tools/CacLtvCalculator";
import { breadcrumbListJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { CAC_LTV_FAQS } from "@/lib/templates-data";
import { buildToolMetadata, CANONICAL_ORIGIN, webApplicationJsonLd } from "@/lib/templates-seo";

export const dynamic = "force-static";
export const revalidate = 3600;

const PAGE_PATH = "/tools/cac-ltv";
const PAGE_TITLE = "ماشین‌حساب آنلاین CAC، LTV و دوره بازگشت سرمایه (تومان)";
const PAGE_DESCRIPTION =
  "محاسبه آنی ارزش طول عمر مشتری (LTV)، نسبت LTV:CAC و Payback Period به تومان با تحلیل سلامت مالی و کپی گزارش آماده تلگرام از پازل (باشگاه مدیران محصول جوان).";

export const metadata = buildToolMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  keywords: [
    "محاسبه LTV",
    "محاسبه CAC",
    "نسبت LTV به CAC",
    "Payback Period",
    "اقتصاد واحد استارتاپ",
    "پازل",
    "باشگاه مدیران محصول جوان",
  ],
});

export default function CacLtvPage() {
  const breadcrumbs = [
    { label: "خانه", href: "/" },
    { label: "ابزارها", href: "/tools" },
    { label: "ماشین‌حساب CAC و LTV", href: PAGE_PATH },
  ];

  const schemas = [
    webApplicationJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      path: PAGE_PATH,
      applicationCategory: "FinanceApplication",
    }),
    faqPageJsonLd(CAC_LTV_FAQS),
    breadcrumbListJsonLd(
      breadcrumbs.map((b) => ({ name: b.label, url: b.href })),
      CANONICAL_ORIGIN,
    ),
  ];

  return (
    <ToolPageShell
      code="TOOL // 04"
      title="ماشین‌حساب CAC، LTV و نرخ ریزش (به تومان)"
      subtitle="محاسبه سریع اقتصاد واحد محصول در پازل (باشگاه مدیران محصول جوان). درآمد ماهانه، نرخ ریزش و هزینه جذب را به تومان وارد کنید تا LTV، نسبت LTV:CAC و دوره بازگشت سرمایه را همراه با تحلیل وضعیت ببینید."
      watermarkEn="CAC / LTV"
      watermarkFa="اقتصاد واحد"
      breadcrumbs={breadcrumbs}
      badges={["محاسبه به تومان", "تحلیل سالم / لب‌مرز / هشدار", "کپی گزارش برای تلگرام"]}
      schemas={schemas}
      faqs={CAC_LTV_FAQS}
      faqTitle="سوالات متداول درباره CAC و LTV"
      ticketLocation="tool_cac_ltv"
      ctaCards={[
        {
          eyebrow: "COURSE // BUSINESS",
          title: "دوره بیزینس و طراحی مدل درآمدی پازل",
          description:
            "اگر می‌خواهید نسبت LTV به CAC محصول خود را با قیمت‌گذاری، حفظ کاربر و طراحی قیف فروش واقعی بهبود دهید، این دوره مستقیماً برای شماست.",
          href: "/courses/business",
          ctaLabel: "مشاهده دوره بیزینس",
          accent: true,
        },
        {
          eyebrow: "TEMPLATE // OKR",
          title: "تبدیل تحلیل ریزش به OKR فصلی",
          description:
            "یافته‌های نرخ ریزش و بازگشت سرمایه را به اهداف قابل اندازه‌گیری فصل بعد تیم تبدیل کنید.",
          href: "/templates/okr",
          ctaLabel: "باز کردن تمپلیت OKR",
        },
        {
          eyebrow: "COMMUNITY // CLUB",
          title: "هم‌فکری در باشگاه مدیران محصول جوان",
          description:
            "بررسی چالش‌های رشد، نگهداشت و قیمت‌گذاری محصولات ایرانی همراه با جامعه پازل.",
          href: "/club",
          ctaLabel: "ورود به صفحه باشگاه",
        },
      ]}
    >
      <CacLtvCalculator />
    </ToolPageShell>
  );
}
