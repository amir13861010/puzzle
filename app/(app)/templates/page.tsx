import Link from "next/link";
import { Calculator, FileText } from "lucide-react";
import ToolPageShell from "@/components/tools/ToolPageShell";
import { breadcrumbListJsonLd } from "@/lib/jsonld";
import { HUB_ITEMS } from "@/lib/templates-data";
import { buildToolMetadata, CANONICAL_ORIGIN, collectionPageJsonLd } from "@/lib/templates-seo";

export const dynamic = "force-static";
export const revalidate = 3600;

const PAGE_PATH = "/templates";
const PAGE_TITLE = "هاب تمپلیت‌های مدیریت محصول و ماشین‌حساب‌های رشد";
const PAGE_DESCRIPTION =
  "مجموعه رایگان تمپلیت‌های آماده PRD، OKR و نقشه راه محصول همراه با ماشین‌حساب‌های CAC/LTV و RICE از پازل (باشگاه مدیران محصول جوان) بدون نیاز به لاگین.";

export const metadata = buildToolMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  keywords: [
    "تمپلیت مدیریت محصول",
    "تمپلیت PRD",
    "تمپلیت OKR",
    "نقشه راه محصول",
    "ماشین حساب LTV CAC",
    "اولویت بندی RICE",
    "پازل",
    "باشگاه مدیران محصول جوان",
  ],
});

export default function TemplatesHubPage() {
  const templates = HUB_ITEMS.filter((item) => item.kind === "template");
  const tools = HUB_ITEMS.filter((item) => item.kind === "tool");

  const breadcrumbs = [
    { label: "خانه", href: "/" },
    { label: "تمپلیت‌ها و ابزارها", href: PAGE_PATH },
  ];

  const schemas = [
    collectionPageJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      path: PAGE_PATH,
      items: HUB_ITEMS.map((item) => ({
        name: item.title,
        description: item.description,
        path: item.href,
      })),
    }),
    breadcrumbListJsonLd(
      breadcrumbs.map((b) => ({ name: b.label, url: b.href })),
      CANONICAL_ORIGIN,
    ),
  ];

  return (
    <ToolPageShell
      code="HUB // 00"
      title="تمپلیت‌های آماده و ماشین‌حساب‌های محصول"
      subtitle="ابزارهای کاربردی پازل (باشگاه مدیران محصول جوان) برای نوشتن سند محصول، هدف‌گذاری فصلی، نقشه راه و محاسبه شاخص‌های رشد. آماده استفاده فوری، کپی در Notion و اشتراک با تیم."
      watermarkEn="TEMPLATES"
      watermarkFa="جعبه ابزار محصول"
      breadcrumbs={breadcrumbs}
      badges={["۳ تمپلیت استاندارد", "۲ ماشین‌حساب زنده", "۱۰۰٪ رایگان و بدون لاگین"]}
      schemas={schemas}
      ticketLocation="templates_hub"
      ctaHeading="یادگیری عمیق‌تر در پازل (باشگاه مدیران محصول جوان)"
      ctaCards={[
        {
          eyebrow: "GUIDE // PRODUCT",
          title: "مسیر تبدیل شدن به مدیر محصول",
          description:
            "اگر می‌خواهید بدانید مدیر محصول دقیقاً چه نقشی در تیم دارد و این تمپلیت‌ها کجای کار روزمره می‌نشینند، راهنمای جامع را بخوانید.",
          href: "/product",
          ctaLabel: "مطالعه راهنمای مدیر محصول",
        },
        {
          eyebrow: "CAREER // APM",
          title: "دستیار مدیر محصول (APM) کیست؟",
          description:
            "آشنایی با وظایف روزمره دستیار مدیر محصول، مهارت‌های کلیدی ورود به بازار کار و نحوه استفاده از فریم‌ورک‌های اولویت‌بندی.",
          href: "/APM",
          ctaLabel: "مشاهده راهنمای APM",
        },
        {
          eyebrow: "COURSE // BUSINESS",
          title: "دوره بیزینس و مدل درآمدی پازل",
          description:
            "تبدیل تحلیل اقتصاد واحد، CAC، LTV و استراتژی محصول به تصمیم‌های سودآور برای کسب‌وکارهای ایرانی.",
          href: "/courses/business",
          ctaLabel: "بررسی دوره بیزینس",
          accent: true,
        },
      ]}
    >
      <div className="space-y-12">
        {/* بخش ۱: ۳ تمپلیت آماده */}
        <section aria-labelledby="hub-templates-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-black pb-4">
            <div>
              <p className="mb-1 font-mono text-[11px] font-black uppercase tracking-[0.25em] text-neutral-500">
                [ 01 // PRODUCT TEMPLATES ]
              </p>
              <h2
                id="hub-templates-heading"
                className="text-2xl font-black text-black md:text-4xl"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                تمپلیت‌های آماده مستندسازی و استراتژی
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 border border-black bg-white px-3 py-1 font-mono text-xs font-black">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3 TEMPLATES</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {templates.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex h-full flex-col justify-between border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000] transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="border border-black bg-[#c8ff00] px-2.5 py-0.5 font-mono text-[10px] font-black text-black">
                      {item.code}
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                      {item.kindLabel}
                    </span>
                  </div>

                  <h3
                    className="mt-5 text-xl font-black leading-snug text-black md:text-2xl"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.title}
                  </h3>

                  <p
                    className="mt-2 text-xs font-bold text-neutral-600 md:text-sm"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.subtitle}
                  </p>

                  <p
                    className="mt-4 text-sm leading-7 text-neutral-700"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {item.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="border border-black/20 bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-bold text-neutral-800"
                        style={{ fontFamily: "var(--font-doran)" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t-2 border-black pt-4">
                  <span
                    className="text-sm font-black text-black"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.ctaLabel} ❋
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 place-items-center border border-black bg-black font-mono text-base font-black text-[#c8ff00] transition-colors group-hover:bg-[#c8ff00] group-hover:text-black"
                  >
                    ←
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* بخش ۲: ۲ ماشین‌حساب زنده */}
        <section aria-labelledby="hub-tools-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-black pb-4">
            <div>
              <p className="mb-1 font-mono text-[11px] font-black uppercase tracking-[0.25em] text-neutral-500">
                [ 02 // INTERACTIVE CALCULATORS ]
              </p>
              <h2
                id="hub-tools-heading"
                className="text-2xl font-black text-black md:text-4xl"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                ماشین‌حساب‌های تصمیم‌گیری محصول و رشد
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 border border-black bg-black px-3 py-1 font-mono text-xs font-black text-[#c8ff00]">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>2 LIVE TOOLS</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {tools.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex h-full flex-col justify-between border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000] transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none md:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="border border-black bg-black px-2.5 py-0.5 font-mono text-[10px] font-black text-[#c8ff00]">
                      {item.code}
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                      {item.kindLabel}
                    </span>
                  </div>

                  <h3
                    className="mt-5 text-2xl font-black leading-snug text-black md:text-3xl"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.title}
                  </h3>

                  <p
                    className="mt-2 text-sm font-bold text-neutral-600"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.subtitle}
                  </p>

                  <p
                    className="mt-4 text-sm leading-8 text-neutral-700 md:text-base"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {item.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="border border-black/20 bg-[#f5f5f5] px-2.5 py-1 text-xs font-bold text-neutral-800"
                        style={{ fontFamily: "var(--font-doran)" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t-2 border-black pt-4">
                  <span
                    className="text-base font-black text-black"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.ctaLabel} ❋
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 place-items-center border border-black bg-[#c8ff00] font-mono text-base font-black text-black transition-colors group-hover:bg-black group-hover:text-[#c8ff00]"
                  >
                    ←
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </ToolPageShell>
  );
}
