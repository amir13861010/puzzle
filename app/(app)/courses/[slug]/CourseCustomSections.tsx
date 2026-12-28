/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { CourseCustomSection } from "@/lib/data";

type Props = { sections: CourseCustomSection[] };

const accentClasses = {
  lime: "bg-[#c8ff00] text-black",
  orange: "bg-[#ff6b35] text-white",
  blue: "bg-[#00b4d8] text-black",
  dark: "bg-black text-white",
} as const;

const layoutClasses = {
  cards: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
  numbered: "space-y-1",
  checklist: "grid grid-cols-1 md:grid-cols-2 gap-4",
} as const;

function safeHref(value?: string | null) {
  const url = value?.trim();
  if (!url) return null;
  if (/^https?:\/\/(www\.)?puzzleio\.ir(\/|$)/i.test(url)) {
    const path = url.replace(/^https?:\/\/(www\.)?puzzleio\.ir/i, "");
    return path.startsWith("/") ? path : `/${path}`;
  }
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  return null;
}

export const DEFAULT_APM_BANNER_SECTION: CourseCustomSection = {
  id: "default-apm-banner",
  title: "راهنمای جامع دستیار مدیر محصول (APM)",
  layout: "banner",
  items: [
    {
      id: "default-apm-banner-item",
      title: "وظایف دستیار مدیر محصول (APM) چیست؟",
      image_url: "/api/media/file/APM-1400x408.webp",
      image_card_url: "/api/media/file/APM-1400x408.webp",
      image_alt: "وظایف دستیار مدیر محصول (APM) چیست؟ مطالعه راهنمای جامع در باشگاه پازل",
      link_label: "مطالعه مقاله",
      link_url: "/APM",
    },
  ],
};

/**
 * Identifies custom sections that should render as a slim bottom banner
 * instead of an upper-page content block.
 */
export function isBottomBannerSection(section: CourseCustomSection): boolean {
  if (section.layout === "banner") return true;
  if (section.layout !== "checklist") return false;
  if (section.description?.trim()) return false;
  const items = section.items ?? [];
  if (items.length !== 1) return false;
  const item = items[0];
  return Boolean(!item.description?.trim() && item.image_url && safeHref(item.link_url));
}

export default function CourseCustomSections({ sections }: Props) {
  if (!sections.length) return null;

  return (
    <>
      {sections.map((section, sectionIndex) => {
        const layout: keyof typeof layoutClasses =
          section.layout && section.layout in layoutClasses
            ? (section.layout as keyof typeof layoutClasses)
            : "cards";
        const accent = section.accent && section.accent in accentClasses ? section.accent : "lime";
        const items = section.items ?? [];

        return (
          <section key={section.id ?? `${section.title}-${sectionIndex}`} className="border-b border-black/10 py-16 md:py-24">
            <div className="mx-auto max-w-[1400px] px-6 md:px-12">
              <div className="mb-10 md:mb-14 max-w-3xl">
                <p className="mb-3 font-mono text-[10px] tracking-[0.3em] text-neutral-400">[ COURSE SECTION {String(sectionIndex + 1).padStart(2, "0")} ]</p>
                <h2 className="text-2xl font-black md:text-4xl" style={{ fontFamily: "var(--font-doran)" }}>{section.title}</h2>
                {section.description && <p className="mt-4 whitespace-pre-line text-sm leading-8 text-neutral-600 md:text-base" style={{ fontFamily: "var(--font-doran)" }}>{section.description}</p>}
              </div>

              {items.length > 0 && (
                <div className={layoutClasses[layout]}>
                  {items.map((item, itemIndex) => {
                    const href = safeHref(item.link_url);
                    const marker = layout === "checklist" ? "✓" : String(itemIndex + 1).padStart(2, "0");
                    const itemClass = layout === "numbered"
                      ? "flex gap-5 border-b border-black/10 py-5 last:border-0"
                      : layout === "checklist"
                        ? "flex gap-4 rounded-xl border border-black/10 bg-white p-5 md:p-6"
                        : "overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)]";

                    return (
                      <article key={item.id ?? `${item.title}-${itemIndex}`} className={itemClass}>
                        {layout === "cards" && item.image_url && (
                          <div className="aspect-[16/9] overflow-hidden bg-neutral-100">
                            <img src={item.image_url} alt={item.image_alt || item.title} className="h-full w-full object-cover" />
                          </div>
                        )}
                        <div className={`shrink-0 flex h-10 w-10 items-center justify-center rounded-xl font-mono text-sm font-black ${accentClasses[accent]}`}>
                          {marker}
                        </div>
                        <div className={layout === "cards" ? "p-5 pt-4 md:p-6 md:pt-5" : "min-w-0 flex-1"}>
                          <h3 className="text-base font-black md:text-lg" style={{ fontFamily: "var(--font-doran)" }}>{item.title}</h3>
                          {item.description && <p className="mt-2 whitespace-pre-line text-sm leading-7 text-neutral-600" style={{ fontFamily: "var(--font-doran)" }}>{item.description}</p>}
                          {layout !== "cards" && item.image_url && (
                            <img src={item.image_url} alt={item.image_alt || item.title} className="mt-4 max-h-64 w-full rounded-lg object-cover" />
                          )}
                          {item.link_label && href && (
                            <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined} className="mt-4 inline-flex text-sm font-bold underline underline-offset-4 decoration-black/30 hover:decoration-black" style={{ fontFamily: "var(--font-doran)" }}>
                              {item.link_label}
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}

/**
 * Renders slim, minimal, full-bar clickable banners at the bottom of a course page.
 */
export function CourseBottomBanners({ sections }: Props) {
  const entries = sections.flatMap((section) =>
    (section.items ?? []).map((item) => ({ section, item })),
  );
  if (!entries.length) return null;

  return (
    <section
      aria-label="مطالب مرتبط"
      className="border-t border-black/10 bg-white py-3 md:py-4"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 space-y-3">
        {entries.map(({ section, item }, index) => {
          const href = safeHref(item.link_url);
          const imageSrc = item.image_card_url || item.image_url;
          const imageAlt = item.image_alt || item.title;
          const isExternal = Boolean(href && /^https?:\/\//i.test(href));

          const barContent = (
            <div className="flex items-center justify-between gap-3 md:gap-4 border border-black/15 bg-[#fafafa] px-3.5 py-2 md:px-5 md:py-2.5 transition-all group-hover:border-black group-hover:bg-white">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-8 w-1 shrink-0 bg-[#c8ff00] transition-all group-hover:w-1.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-block bg-[#c8ff00] px-1.5 py-0.5 font-mono text-[9px] font-black uppercase tracking-[0.2em] text-black">
                      GUIDE
                    </span>
                    <span
                      className="truncate text-[11px] font-medium text-neutral-500"
                      style={{ fontFamily: "var(--font-doran)" }}
                    >
                      {section.title}
                    </span>
                  </div>
                  <p
                    className="mt-1 line-clamp-2 md:truncate text-sm font-black leading-snug text-black md:text-base"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.title}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3 md:gap-4">
                {imageSrc && (
                  <div className="hidden sm:block h-11 md:h-12 aspect-[24/7] overflow-hidden border border-black/10 bg-[#f7f6f2]">
                    <img
                      src={imageSrc}
                      alt={imageAlt}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <span
                  className="inline-flex items-center gap-1.5 border border-black bg-black px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors group-hover:bg-[#c8ff00] group-hover:text-black sm:px-3.5 sm:py-2 sm:text-xs"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  <span>{item.link_label?.trim() || "مطالعه مقاله"}</span>
                  <span aria-hidden="true" className="font-mono text-sm transition-transform group-hover:-translate-x-0.5">
                    ←
                  </span>
                </span>
              </div>
            </div>
          );

          const key = item.id ?? `${item.title}-${index}`;
          if (!href) {
            return <div key={key}>{barContent}</div>;
          }
          if (isExternal) {
            return (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="group block w-full"
              >
                {barContent}
              </a>
            );
          }
          return (
            <Link key={key} href={href} className="group block w-full">
              {barContent}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
