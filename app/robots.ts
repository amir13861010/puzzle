import type { MetadataRoute } from "next";
import { getPayloadClient } from "@/lib/payload";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  let siteUrl = "https://www.puzzleio.ir";
  let allowIndexing = true;
  try {
    const payload = await getPayloadClient();
    const settings = await payload.findGlobal({ slug: "seo-settings" as never }) as unknown as Record<string, unknown>;
    if (typeof settings.siteUrl === "string" && settings.siteUrl) siteUrl = settings.siteUrl;
    allowIndexing = settings.allowIndexing !== false;
  } catch (error) {
    console.error("Failed to load SEO settings for robots.txt", error);
  }

  const mediaAllow = ["/api/media/file/", "/api/media/file"];

  return {
    rules: allowIndexing
      ? [
          {
            userAgent: "*",
            allow: ["/", ...mediaAllow],
            disallow: ["/admin/", "/api/", "/checkout/"],
          },
          {
            userAgent: ["Googlebot-Image", "msnbot-media"],
            allow: ["/", ...mediaAllow],
            disallow: ["/admin/", "/checkout/"],
          },
        ]
      : {
          userAgent: "*",
          disallow: ["/admin/", "/api/", "/checkout/"],
        },
    sitemap: `${siteUrl.replace(/\/$/, "")}/sitemap.xml`,
  };
}
