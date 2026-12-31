import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/jsonld";
import { socialTags } from "@/lib/seo";

export const CANONICAL_ORIGIN = SITE_ORIGIN;

export type CollectionItem = {
  name: string;
  description: string;
  path: string;
};

/**
 * Builds CollectionPage JSON-LD for template and tool hub pages.
 */
export function collectionPageJsonLd({
  name,
  description,
  path,
  items,
}: {
  name: string;
  description: string;
  path: string;
  items: CollectionItem[];
}) {
  const url = `${CANONICAL_ORIGIN}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    inLanguage: "fa-IR",
    isPartOf: {
      "@type": "WebSite",
      name: "پازل (باشگاه مدیران محصول جوان)",
      url: CANONICAL_ORIGIN,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        description: item.description,
        url: `${CANONICAL_ORIGIN}${item.path}`,
      })),
    },
  };
}

/**
 * Builds WebApplication JSON-LD for interactive product templates and calculators.
 */
export function webApplicationJsonLd({
  name,
  description,
  path,
  applicationCategory = "BusinessApplication",
}: {
  name: string;
  description: string;
  path: string;
  applicationCategory?: string;
}) {
  const url = `${CANONICAL_ORIGIN}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url,
    inLanguage: "fa-IR",
    applicationCategory,
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "IRR",
    },
    publisher: {
      "@type": "EducationalOrganization",
      name: "پازل (باشگاه مدیران محصول جوان)",
      url: CANONICAL_ORIGIN,
    },
  };
}

/**
 * Generates consistent canonical and OpenGraph metadata for template/tool routes.
 */
export function buildToolMetadata({
  title,
  description,
  path,
  keywords,
}: {
  title: string;
  description: string;
  path: string;
  keywords: string[];
}): Metadata {
  const canonicalUrl = `${CANONICAL_ORIGIN}${path}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: canonicalUrl },
    ...socialTags({
      title,
      description,
      url: canonicalUrl,
      type: "website",
    }),
  };
}
