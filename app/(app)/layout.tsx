import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { getPayloadClient } from "@/lib/payload";
import localFont from "next/font/local";
import {
  Space_Grotesk,
  Inter,
  Playfair_Display,
  JetBrains_Mono,
} from "next/font/google";
import Script from "next/script";
import ConditionalHeader from "@/components/ConditionalHeader";
import Footer from "@/components/sections/Footer";
import SupportButton from "@/components/SupportButton";
import MetricsBeacon from "@/components/MetricsBeacon";
import { getBlogCategories } from "@/lib/blog-categories";
import { jsonLdScript, organizationJsonLd } from "@/lib/seo";
import "../globals.css";

const doran = localFont({
  src: [
    {
      path: "../fonts/doran/Doran-VF.ttf",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-doran",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-sans-latin",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const defaults = {
    siteName: "پازل",
    title: "پازل — باشگاه مدیران محصول جوان",
    titleTemplate: "%s | پازل",
    description: "جامعه‌ای غیررسمی، منتقد و رو به رشد برای مدیران محصول، دیزاینرها و سازندگان جسور.",
    keywords: "پازل, باشگاه مدیران محصول, مدیریت محصول, تهران",
    siteUrl: "https://www.puzzleio.ir",
    canonicalUrl: "/",
    allowIndexing: true,
  };
  let settings: typeof defaults & Record<string, unknown> = defaults;

  try {
    const global = await unstable_cache(
      async () => {
        const payload = await getPayloadClient();
        return payload.findGlobal({ slug: "seo-settings" as never });
      },
      ["seo-settings"],
      { revalidate: 3600, tags: ["payload"] },
    )();
    settings = { ...defaults, ...(global as unknown as Record<string, unknown>) } as typeof settings;
  } catch (error) {
    console.error("Failed to load SEO settings", error);
  }

  const siteName = String(settings.siteName || defaults.siteName);
  const title = String(settings.title || defaults.title);
  const description = String(settings.description || defaults.description);
  const siteUrl = String(settings.siteUrl || defaults.siteUrl);
  const ogTitle = String(settings.ogTitle || title);
  const ogDescription = String(settings.ogDescription || description);
  const ogImageDoc = settings.ogImage && typeof settings.ogImage === "object"
    ? (settings.ogImage as { url?: string; width?: number; height?: number })
    : undefined;
  const media = ogImageDoc?.url && !ogImageDoc.url.toLowerCase().endsWith(".svg")
    ? ogImageDoc.url
    : undefined;
  const image = media || "/og-image.jpg";
  const imageWidth = media ? ogImageDoc?.width : 2048;
  const imageHeight = media ? ogImageDoc?.height : 2048;
  const keywords = String(settings.keywords || defaults.keywords)
    .split(/[,،]/)
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  const allowIndexing = settings.allowIndexing !== false;

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: String(settings.titleTemplate || defaults.titleTemplate) },
    description,
    keywords,
    authors: [{ name: "Puzzle Club", url: siteUrl }],
    creator: "Puzzle Club",
    publisher: "Puzzle Club",
    applicationName: siteName,
    alternates: { canonical: String(settings.canonicalUrl || "/") },
    verification: {
      ...(settings.googleSiteVerification
        ? { google: String(settings.googleSiteVerification) }
        : {}),
      yandex: "25dd0da7a93fe5af",
    },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      url: siteUrl,
      siteName,
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: image,
          ...(imageWidth ? { width: imageWidth } : {}),
          ...(imageHeight ? { height: imageHeight } : {}),
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [image],
      creator: settings.twitterHandle ? String(settings.twitterHandle) : undefined,
    },
    robots: {
      index: allowIndexing,
      follow: allowIndexing,
      googleBot: {
        index: allowIndexing,
        follow: allowIndexing,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [{ url: "/og-image.svg", type: "image/svg+xml", sizes: "any" }],
      shortcut: [{ url: "/og-image.svg", type: "image/svg+xml" }],
      apple: [{ url: "/og-image.jpg" }],
    },
  };
}

const GA_ID = "G-EYHG60JB3K";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const blogCategories = await getBlogCategories().catch((error) => {
    console.error("Failed to load blog categories", error);
    return [];
  });

  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${doran.variable} ${spaceGrotesk.variable} ${inter.variable} ${playfair.variable} ${jetbrains.variable} antialiased`}
    >
      <head>
        <Script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}', { page_path: window.location.pathname });
            `,
          }}
        />
      </head>
      <body className="font-sans bg-black">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd()) }}
        />
        <ConditionalHeader blogCategories={blogCategories} />
        {children}
        <Footer />
        <SupportButton />
        <MetricsBeacon />
      </body>
    </html>
  );
}
