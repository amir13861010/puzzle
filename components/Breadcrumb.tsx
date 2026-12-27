import Link from "next/link";
import { ChevronLeft, Home } from "lucide-react";
import { breadcrumbListJsonLd, jsonLdScript, SITE_ORIGIN } from "@/lib/jsonld";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  tone?: "light" | "dark";
  siteUrl?: string;
  includeJsonLd?: boolean;
  className?: string;
};

/**
 * Renders a mobile-friendly RTL Persian breadcrumb trail and matching BreadcrumbList JSON-LD.
 */
export default function Breadcrumb({
  items,
  tone = "light",
  siteUrl = SITE_ORIGIN,
  includeJsonLd = true,
  className = "",
}: BreadcrumbProps) {
  const validItems = items
    .map((item) => ({ ...item, label: item.label.trim() }))
    .filter((item) => item.label.length > 0);

  if (validItems.length === 0) return null;

  const isDark = tone === "dark";
  const linkClass = isDark
    ? "inline-flex items-center gap-1.5 min-h-[28px] px-1.5 py-0.5 text-white/70 hover:text-black hover:bg-[#c8ff00] transition-colors shrink-0"
    : "inline-flex items-center gap-1.5 min-h-[28px] px-1.5 py-0.5 text-neutral-600 hover:text-black hover:bg-[#c8ff00] transition-colors shrink-0";
  const activeClass = isDark
    ? "block min-w-0 truncate font-bold text-[#c8ff00] bg-white/[0.08] border border-white/20 px-2.5 py-1"
    : "block min-w-0 truncate font-bold text-black bg-[#c8ff00] border border-black px-2.5 py-1";
  const separatorClass = isDark
    ? "w-3.5 h-3.5 shrink-0 text-white/35"
    : "w-3.5 h-3.5 shrink-0 text-neutral-400";

  const schema = includeJsonLd
    ? breadcrumbListJsonLd(
        validItems.map((item) => ({ name: item.label, url: item.href })),
        siteUrl,
      )
    : null;

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }}
        />
      )}
      <nav
        aria-label="مسیر صفحه"
        dir="rtl"
        className={`min-w-0 max-w-full ${className}`}
      >
        <ol
          className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-xs md:text-sm font-medium min-w-0"
          style={{ fontFamily: "var(--font-doran)" }}
        >
          {validItems.map((item, index) => {
            const isFirst = index === 0;
            const isLast = index === validItems.length - 1;

            return (
              <li
                key={`${item.label}-${index}`}
                className={
                  isLast
                    ? "flex items-center gap-1.5 min-w-0 max-w-full sm:max-w-[380px] md:max-w-[520px]"
                    : "flex items-center gap-1.5 shrink-0"
                }
              >
                {index > 0 && (
                  <ChevronLeft className={separatorClass} aria-hidden="true" />
                )}
                {!isLast && item.href ? (
                  <Link href={item.href} className={linkClass}>
                    {isFirst && (
                      <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    title={item.label}
                    className={
                      isLast
                        ? activeClass
                        : "inline-flex items-center min-h-[28px] px-1.5 py-0.5 text-neutral-500"
                    }
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
