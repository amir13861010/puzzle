import { unstable_cache } from "next/cache";
import { getPayloadClient } from "@/lib/payload";

export const DEFAULT_SITE_URL = "https://www.puzzleio.ir";
export const DEFAULT_SITE_NAME = "پازل";
export const DEFAULT_OG_IMAGE = "/og-image.jpg";
export const ORGANIZATION_NAME = "پازل | باشگاه مدیران محصول جوان";
export const INSTAGRAM_URL = "https://www.instagram.com/puzzle_io/";
export const LINKEDIN_URL = "https://www.linkedin.com/company/%D9%BE%D8%A7%D8%B2%D9%84/";
export const TELEGRAM_COMMUNITY_URL = "https://t.me/puzzle_modiarn_mahsol";
export const TELEGRAM_SUPPORT_URL = "https://t.me/puzzleio_ir";

export function organizationJsonLd(siteUrl = DEFAULT_SITE_URL) {
  const url = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: ORGANIZATION_NAME,
    alternateName: ["پازل", "باشگاه مدیران محصول جوان", "Puzzle Club"],
    url,
    logo: `${url}/og-image.jpg`,
    description:
      "جامعه‌ای غیررسمی، منتقد و رو به رشد برای مدیران محصول، دیزاینرها و سازندگان جسور.",
    sameAs: [
      INSTAGRAM_URL,
      LINKEDIN_URL,
      TELEGRAM_COMMUNITY_URL,
      TELEGRAM_SUPPORT_URL,
    ],
  };
}

export type SeoSite = {
  siteName: string;
  siteUrl: string;
  twitterHandle?: string;
};

export async function getSeoSite(): Promise<SeoSite> {
  try {
    const global = await unstable_cache(
      async () => {
        const payload = await getPayloadClient();
        return payload.findGlobal({ slug: "seo-settings" as never });
      },
      ["seo-settings"],
      { revalidate: 3600, tags: ["payload"] },
    )();
    const settings = global as unknown as Record<string, unknown>;
    const twitterHandle = typeof settings.twitterHandle === "string" ? settings.twitterHandle.trim() : "";
    return {
      siteName: String(settings.siteName || DEFAULT_SITE_NAME),
      siteUrl: String(settings.siteUrl || DEFAULT_SITE_URL).replace(/\/$/, ""),
      twitterHandle: twitterHandle || undefined,
    };
  } catch {
    return { siteName: DEFAULT_SITE_NAME, siteUrl: DEFAULT_SITE_URL };
  }
}

export function absoluteUrl(siteUrl: string, path?: string | null) {
  if (!path) return undefined;
  try {
    return new URL(path, `${siteUrl.replace(/\/$/, "")}/`).toString();
  } catch {
    return undefined;
  }
}

export {
  breadcrumbListJsonLd,
  faqPageJsonLd,
  jsonLdScript,
  webSiteJsonLd,
  type BreadcrumbSchemaItem,
  type FaqSchemaItem,
} from "./jsonld";

export function socialTags({
  title,
  description,
  image,
  url,
  type = "website",
  twitterHandle,
}: {
  title: string;
  description: string;
  image?: string | null;
  url?: string;
  type?: "website" | "article";
  twitterHandle?: string;
}) {
  const images = [image?.trim() || DEFAULT_OG_IMAGE];
  return {
    openGraph: {
      title,
      description,
      type,
      url,
      images,
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images,
      creator: twitterHandle,
    },
  };
}
