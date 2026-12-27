export const SITE_ORIGIN = "https://www.puzzleio.ir";

export type FaqSchemaItem = {
  question: string;
  answer: string;
};

export type BreadcrumbSchemaItem = {
  name: string;
  url?: string;
};

function resolveSchemaUrl(siteUrl: string, pathOrUrl?: string) {
  if (!pathOrUrl) return undefined;
  try {
    return new URL(pathOrUrl, `${siteUrl.replace(/\/$/, "")}/`).toString();
  } catch {
    return undefined;
  }
}

export function faqPageJsonLd(items: FaqSchemaItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function breadcrumbListJsonLd(
  items: BreadcrumbSchemaItem[],
  siteUrl = SITE_ORIGIN,
) {
  const validItems = items
    .map((item) => ({
      name: item.name.trim(),
      url: resolveSchemaUrl(siteUrl, item.url),
    }))
    .filter((item) => item.name.length > 0);

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: validItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

export function webSiteJsonLd({
  name = "پازل — باشگاه مدیران محصول جوان",
  siteUrl = SITE_ORIGIN,
}: {
  name?: string;
  siteUrl?: string;
} = {}) {
  const url = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    alternateName: ["پازل", "باشگاه مدیران محصول جوان", "Puzzle Club"],
    url,
    inLanguage: "fa-IR",
  };
}

export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
