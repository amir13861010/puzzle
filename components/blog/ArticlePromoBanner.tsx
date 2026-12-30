import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type ArticlePromoBannerProps = {
  href: string;
  title: string;
  badge?: string;
  ctaLabel?: string;
};

/**
 * Editorial promo banner matching the APM-1400x408 (24:7) Neo-Brutalist style.
 */
export default function ArticlePromoBanner({
  href,
  title,
  badge = "مدیریت محصول",
  ctaLabel = "مطالعه مقاله",
}: ArticlePromoBannerProps) {
  return (
    <figure className="my-8 not-prose" dir="rtl">
      <Link
        href={href}
        aria-label={`${title} — ${ctaLabel}`}
        className="group relative flex w-full items-center justify-between gap-4 overflow-hidden border-2 border-black bg-[#f7f6f2] px-5 py-6 text-right shadow-[6px_6px_0px_#000] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0px_#000] sm:aspect-[24/7] sm:px-10 sm:py-0"
      >
        {/* بافت خطوط ظریف پس‌زمینه مشابه بنر APM */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1400 408"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <circle cx="1310" cy="360" r="95" fill="none" stroke="#e8e3d6" strokeWidth="1.5" />
          <circle cx="80" cy="50" r="78" fill="none" stroke="#ece8dc" strokeWidth="1.5" />
          <path d="M1110 345 H1350 V220" fill="none" stroke="#e8e2d3" strokeWidth="1.2" />
          <path d="M250 110 H520 M450 55 V165" fill="none" stroke="#ece7da" strokeWidth="1.2" />
        </svg>

        {/* محتوای متنی سمت راست */}
        <div className="relative z-10 min-w-0 flex-1 space-y-2.5 sm:space-y-3">
          <span
            className="inline-block rounded-full bg-[#ece9df] px-3 py-1 text-[11px] font-bold text-[#5e5b52] sm:text-xs"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {badge}
          </span>
          <p
            className="text-lg font-black leading-snug text-[#171e2b] sm:text-2xl md:text-[28px]"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {title}
          </p>
          <span
            className="inline-flex items-center gap-2 rounded-lg bg-[#171e2b] px-4 py-2 text-xs font-bold text-white transition-colors group-hover:bg-black sm:text-sm"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            <span>{ctaLabel}</span>
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
          </span>
        </div>

        {/* گرافیک خطی مینیمال سمت چپ */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          className="relative z-10 hidden h-28 w-auto shrink-0 sm:block md:h-36"
        >
          <path
            d="M28 135 H95 C120 135 125 120 125 95 C125 70 138 62 162 62 H205 C228 62 232 48 232 30 C232 18 242 14 256 14 H285"
            fill="none"
            stroke="#171e2b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M148 148 V95 C148 80 156 76 172 76 H225 C242 76 246 66 246 52"
            fill="none"
            stroke="#d86b47"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M180 18 V126 M128 38 H180 V95 H232"
            fill="none"
            stroke="#cfc3ac"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="28" cy="135" r="4.5" fill="#171e2b" />
          <circle cx="288" cy="14" r="4.5" fill="#d86b47" />
          <circle cx="180" cy="62" r="4.5" fill="#cfc3ac" />
          <circle cx="246" cy="52" r="3.5" fill="#d86b47" />
          <circle cx="148" cy="112" r="3.5" fill="#cfc3ac" />
          <path
            d="M145 33 L151 39 L161 28"
            fill="none"
            stroke="#171e2b"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon
            points="214,132 228,112 242,132"
            fill="none"
            stroke="#171e2b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="220"
            y="128"
            width="12"
            height="12"
            transform="rotate(45 226 134)"
            fill="none"
            stroke="#d86b47"
            strokeWidth="1.6"
          />
        </svg>
      </Link>
    </figure>
  );
}
