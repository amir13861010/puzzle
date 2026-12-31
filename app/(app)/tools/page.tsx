import Link from "next/link";
import ToolPageShell from "@/components/tools/ToolPageShell";
import { breadcrumbListJsonLd } from "@/lib/jsonld";
import { HUB_ITEMS } from "@/lib/templates-data";
import { buildToolMetadata, CANONICAL_ORIGIN, collectionPageJsonLd } from "@/lib/templates-seo";

export const dynamic = "force-static";
export const revalidate = 3600;

const PAGE_PATH = "/tools";
const PAGE_TITLE = "ماشین‌حساب‌ها و ابزارهای رایگان مدیریت محصول";
const PAGE_DESCRIPTION =
  "مجموعه ابزارهای تعاملی پازل (باشگاه مدیران محصول جوان): ماشین‌حساب CAC و LTV به تومان و جدول اولویت‌بندی RICE با خروجی آماده تیم.";

export const metadata = buildToolMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  keywords: [
    "ابزار مدیریت محصول",
    "ماشین حساب CAC LTV",
    "اولویت بندی RICE",
    "پازل",
    "باشگاه مدیران محصول جوان",
  ],
});

export default function ToolsIndexPage() {
  const tools = HUB_ITEMS.filter((item) => item.kind === "tool");

  const breadcrumbs = [
    { label: "خانه", href: "/" },
    { label: "ابزارها", href: PAGE_PATH },
  ];

  const schemas = [
    collectionPageJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      path: PAGE_PATH,
      items: tools.map((item) => ({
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
      code="TOOLS // HUB"
      title="ابزارها و ماشین‌حساب‌های محصول و رشد"
      subtitle="ماشین‌حساب‌های رایگان پازل (باشگاه مدیران محصول جوان) برای تصمیم‌گیری سریع و عددی در تیم‌های محصول و رشد."
      watermarkEn="TOOLS"
      watermarkFa="ابزارهای محصول"
      breadcrumbs={breadcrumbs}
      badges={["۲ ماشین‌حساب تعاملی", "کاملاً رایگان", "بدون نیاز به لاگین"]}
      schemas={schemas}
      ticketLocation="tools_hub"
      ctaCards={[
        {
          eyebrow: "HUB // TEMPLATES",
          title: "هاب کامل تمپلیت‌های PRD، OKR و نقشه راه",
          description:
            "مشاهده هر ۳ تمپلیت استاندارد و ۲ ماشین‌حساب در یک صفحه به همراه مثال‌های واقعی ایرانی.",
          href: "/templates",
          ctaLabel: "ورود به هاب تمپلیت‌ها",
          accent: true,
        },
        {
          eyebrow: "COURSE // BUSINESS",
          title: "دوره بیزینس و مدل درآمدی",
          description:
            "تحلیل عمیق اقتصاد واحد، مدل‌های درآمدی و تصمیم‌گیری محصولی در بازار ایران.",
          href: "/courses/business",
          ctaLabel: "مشاهده دوره بیزینس",
        },
      ]}
    >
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
              <h2
                className="mt-5 text-2xl font-black leading-snug text-black"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                {item.title}
              </h2>
              <p
                className="mt-2 text-sm font-bold text-neutral-600"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                {item.subtitle}
              </p>
              <p
                className="mt-4 text-sm leading-8 text-neutral-700"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                {item.description}
              </p>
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
    </ToolPageShell>
  );
}
