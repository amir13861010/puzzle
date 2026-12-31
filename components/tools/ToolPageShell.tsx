import type { ReactNode } from "react";
import { Asterisk } from "lucide-react";
import Breadcrumb, { type BreadcrumbItem } from "@/components/Breadcrumb";
import ToolFaqSection from "@/components/tools/ToolFaqSection";
import ToolCtaCluster, { type CtaCardLink } from "@/components/tools/ToolCtaCluster";
import { CANONICAL_ORIGIN } from "@/lib/templates-seo";
import type { FaqSchemaItem } from "@/lib/jsonld";

type ToolPageShellProps = {
  code: string;
  title: string;
  subtitle: string;
  watermarkEn: string;
  watermarkFa: string;
  breadcrumbs: BreadcrumbItem[];
  badges?: string[];
  schemas: unknown[];
  faqs?: FaqSchemaItem[];
  faqTitle?: string;
  ctaCards: CtaCardLink[];
  ctaHeading?: string;
  ticketLocation: string;
  children: ReactNode;
};

/**
 * Shared Neo-Brutalist page shell matching puzzleio.ir's dark hero, RTL typography, FAQ, and CTA rhythm.
 */
export default function ToolPageShell({
  code,
  title,
  subtitle,
  watermarkEn,
  watermarkFa,
  breadcrumbs,
  badges = ["۱۰۰٪ رایگان", "بدون نیاز به ورود", "آماده استفاده تیمی"],
  schemas,
  faqs = [],
  faqTitle,
  ctaCards,
  ctaHeading,
  ticketLocation,
  children,
}: ToolPageShellProps) {
  return (
    <main
      className="min-h-screen bg-[#f5f5f5] text-black overflow-x-clip selection:bg-[#c8ff00] selection:text-black font-sans"
      dir="rtl"
    >
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      ))}

      {/* هدر تیره نئوبروتال هماهنگ با صفحات مجله، دوره‌ها و باشگاه */}
      <section className="relative overflow-hidden border-b-2 border-black bg-black text-white">
        <div className="pointer-events-none absolute inset-0 select-none overflow-hidden">
          <div
            className="absolute -top-[8%] -left-[3%] text-[24vw] font-black leading-none tracking-tighter whitespace-nowrap text-white/[0.035] uppercase"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {watermarkEn}
          </div>
          <div
            className="absolute bottom-2 right-4 text-[12vw] font-black leading-none whitespace-nowrap text-white/[0.025]"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {watermarkFa}
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px] px-6 pt-28 pb-12 md:px-12 md:pt-36 md:pb-16">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4 md:mb-10">
            <Breadcrumb
              items={breadcrumbs}
              tone="dark"
              siteUrl={CANONICAL_ORIGIN}
              includeJsonLd={false}
              className="min-w-0 flex-1"
            />
            <div className="flex shrink-0 items-center gap-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-white/65">
              <span>{code}</span>
              <Asterisk className="h-3.5 w-3.5 text-[#c8ff00] animate-spin-slow" />
            </div>
          </div>

          <h1
            className="max-w-4xl font-black leading-[1.15] tracking-tight text-white"
            style={{
              fontFamily: "var(--font-doran)",
              fontSize: "clamp(2rem, 4.4vw, 4.25rem)",
            }}
          >
            {title}
          </h1>

          <p
            className="mt-5 max-w-3xl text-base leading-8 text-white/75 md:text-lg md:leading-9"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {badges.map((badge, index) => (
              <span
                key={badge}
                className={
                  index === 0
                    ? "border border-[#c8ff00] bg-[#c8ff00] px-3 py-1 text-xs font-black text-black"
                    : "border border-white/25 bg-white/[0.06] px-3 py-1 text-xs font-bold text-white/85"
                }
                style={{ fontFamily: "var(--font-doran)" }}
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* بخش ابزار یا قالب تعاملی بالای صفحه */}
      <section className="py-10 md:py-16">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">{children}</div>
      </section>

      {/* سوالات متداول SSR */}
      <ToolFaqSection items={faqs} title={faqTitle} />

      {/* خوشه CTA و پیوستن به باشگاه */}
      <ToolCtaCluster
        cards={ctaCards}
        heading={ctaHeading}
        ticketLocation={ticketLocation}
      />
    </main>
  );
}
