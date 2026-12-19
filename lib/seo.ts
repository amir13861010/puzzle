import { unstable_cache } from "next/cache";
import { getPayloadClient } from "@/lib/payload";

export const DEFAULT_SITE_URL = "https://www.puzzleio.ir";
export const DEFAULT_SITE_NAME = "پازل";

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
      { revalidate: 300, tags: ["payload"] },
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

export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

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
  const images = image ? [image] : undefined;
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
