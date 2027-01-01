import { cache } from "react";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPayloadClient } from "@/lib/payload";
import { ArrowRight, Clock, Calendar, Asterisk } from "lucide-react";
import BlogComments from "@/components/BlogComments";
import ShareButton from "@/components/ShareButton";
import BlogCover from "@/components/blog/BlogCover";
import PostBody from "@/components/blog/PostBody";
import ArticleAudio from "@/components/blog/ArticleAudio";
import ArticleToc from "@/components/blog/ArticleToc";
import ArticlePromoBanner from "@/components/blog/ArticlePromoBanner";
import ArticlePodcastEmbed from "@/components/blog/ArticlePodcastEmbed";
import ArticleVideoEmbed from "@/components/blog/ArticleVideoEmbed";
import Breadcrumb from "@/components/Breadcrumb";
import TelegramCommunityTicket from "@/components/TelegramCommunityTicket";
import { asMedia, isAudioFile, mediaUrl } from "@/lib/media";
import { hydrateLexicalMedia, toSlide, type Slide } from "@/lib/lexical-media";
import { absoluteUrl, faqPageJsonLd, getSeoSite, jsonLdScript, socialTags } from "@/lib/seo";
import { extractArticleFaq, planArticleHeadings } from "@/lib/article-headings";
import type { Metadata } from "next";

export const dynamic = "force-static";
export const dynamicParams = true;
export const revalidate = 3600;

export async function generateStaticParams() {
  try {
    const payload = await getPayloadClient();
    const posts = await payload.find({
      collection: "posts",
      where: { status: { equals: "published" } },
      limit: 1000,
      depth: 0,
      pagination: false,
      select: { slug: true },
    });
    return posts.docs
      .map((post) => post.slug)
      .filter((slug): slug is string => typeof slug === "string" && slug.length > 0)
      .map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

const loadPublishedPost = unstable_cache(
  async (slug: string) => {
    const payload = await getPayloadClient();
    const posts = await payload.find({
      collection: "posts",
      where: { slug: { equals: slug }, status: { equals: "published" } },
      limit: 1,
      depth: 2,
    });
    const post = posts.docs[0] ?? null;
    if (!post) return null;
    const content = await hydrateLexicalMedia(payload, post.content);
    return {
      ...post,
      content,
    };
  },
  ["published-post-v1"],
  { revalidate: 3600, tags: ["payload", "blog"] },
);

const getPublishedPost = cache(async (slug: string) => loadPublishedPost(slug));

function coverSlides(post: NonNullable<Awaited<ReturnType<typeof getPublishedPost>>>): Slide[] {
  const cover = toSlide(asMedia(post.coverImage));
  if (post.mediaLayout !== "slider") return cover ? [cover] : [];
  const gallery = (post.gallery || [])
    .map((item) => toSlide(asMedia(item.image), item.caption))
    .filter((slide): slide is Slide => Boolean(slide));
  return [...(cover ? [cover] : []), ...gallery];
}

function readingMinutes(content: unknown) {
  const words = JSON.stringify(content ?? "")
    .split(/\s+/)
    .filter((part) => /[\u0600-\u06FFa-zA-Z]{2,}/.test(part)).length;
  return Math.max(1, Math.round(words / 180));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "مقاله پیدا نشد" };
  const seo = (post as unknown as { meta?: { title?: string; description?: string; image?: { url?: string } | string } }).meta;
  const title = seo?.title?.trim() || post.title;
  const description = seo?.description?.trim() || post.excerpt?.trim() || `مطالعهٔ مقالهٔ ${post.title} در مجلهٔ پازل.`;
  const category = post.parentCategory && typeof post.parentCategory === "object" ? post.parentCategory.name : null;
  const seoImage = seo?.image && typeof seo.image === "object" ? mediaUrl(asMedia(seo.image)) || seo.image.url : null;
  const image = seoImage || mediaUrl(asMedia(post.coverImage)) || (post.coverImage && typeof post.coverImage === "object" ? post.coverImage.url : null);
  const site = await getSeoSite();
  const social = socialTags({
    title,
    description,
    image,
    url: `/${slug}`,
    type: "article",
    twitterHandle: site.twitterHandle,
  });
  return {
    title,
    description,
    keywords: [post.title, category, "مدیریت محصول", "طراحی محصول", "پازل"].filter(Boolean) as string[],
    openGraph: {
      ...social.openGraph,
      type: "article",
      publishedTime: post.publishedAt || post.createdAt,
      modifiedTime: post.updatedAt,
      authors: [site.siteName],
      section: category || undefined,
    },
    twitter: social.twitter,
    alternates: { canonical: `/${slug}` },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();
  const content = post.content;
  const slides = coverSlides(post);
  const minutes = readingMinutes(content);
  const audio = asMedia(post.audio);
  const audioSrc = audio && isAudioFile(audio.mimeType, audio.filename) ? audio.url : null;
  const site = await getSeoSite();
  const seo = (post as unknown as { meta?: { title?: string; description?: string; image?: unknown } }).meta;
  const headline = seo?.title?.trim() || post.title;
  const description = seo?.description?.trim() || post.excerpt?.trim() || `مطالعهٔ مقالهٔ ${post.title} در مجلهٔ پازل.`;
  const image =
    mediaUrl(asMedia(seo?.image)) ||
    mediaUrl(asMedia(post.coverImage)) ||
    slides[0]?.url ||
    "/og-image.jpg";
  const pageUrl = absoluteUrl(site.siteUrl, `/${slug}`);
  const imageUrl = absoluteUrl(site.siteUrl, image);
  const faqItems = extractArticleFaq(content);
  const { tocItems } = planArticleHeadings(content);
  const showToc = tocItems.length >= 2;
  const parsedYear = new Date(post.publishedAt || post.createdAt || Date.now()).getFullYear();
  const issueYear = Number.isFinite(parsedYear) ? parsedYear : 2026;
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    image: imageUrl ? [imageUrl] : undefined,
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt,
    inLanguage: "fa-IR",
    author: {
      "@type": "Organization",
      name: site.siteName,
      url: site.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: site.siteName,
      url: site.siteUrl,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl(site.siteUrl, "/og-image.jpg"),
      },
    },
    mainEntityOfPage: pageUrl
      ? {
          "@type": "WebPage",
          "@id": pageUrl,
        }
      : undefined,
  };

  // استخراج اطلاعات دسته‌بندی
  const parentCategory =
    post.parentCategory && typeof post.parentCategory === "object"
      ? post.parentCategory
      : null;
  const subCategory =
    post.subCategory && typeof post.subCategory === "object"
      ? post.subCategory
      : null;

  return (
    <main
      className="bg-[#f5f5f5] text-black overflow-x-clip selection:bg-[#c8ff00] selection:text-black min-h-screen relative font-sans"
      dir="rtl"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(articleLd) }} />
      {faqItems.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqPageJsonLd(faqItems)) }} />
      )}
      {/* واترمارک بزرگ و کم‌رنگ پس‌زمینه */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
        <div
          className="absolute top-[6%] -left-[8%] text-black/[0.035] font-black text-[24vw] leading-none whitespace-nowrap uppercase tracking-tighter"
          style={{ fontFamily: "var(--font-display)" }}
        >
          ESSAY DISPATCH
        </div>
        <div
          className="absolute bottom-1/4 -right-10 text-black/[0.025] font-black text-[16vw] leading-none whitespace-nowrap"
          style={{ fontFamily: "var(--font-doran)" }}
        >
          یادداشت تخصصی
        </div>
      </div>

      <article className="pt-24 md:pt-36 pb-24 relative z-10">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12">
          {/* نوار مسیر (Breadcrumb) + مشخصات ژورنالی */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-black pb-4 mb-10 md:mb-16">
            <Breadcrumb
              items={[
                { label: "خانه", href: "/" },
                { label: "مجله", href: "/blog" },
                { label: post.title, href: `/${slug}` },
              ]}
              tone="light"
              siteUrl={site.siteUrl}
              className="flex-1 min-w-0"
            />

            <div className="flex items-center gap-3 text-[11px] font-mono font-bold uppercase tracking-widest text-neutral-600 shrink-0">
              <span className="hidden sm:inline">
                VOL. {issueYear} {"//"} ISSUE #{post.id ? String(post.id).slice(-4) : "001"}
              </span>
              <Asterisk className="w-3.5 h-3.5 animate-spin-slow" />
            </div>
          </div>

          {/* سربرگ مقاله (Title, Excerpt, Metadata) */}
          <header className="max-w-4xl mx-auto mb-12 md:mb-16">
            <div className="flex flex-wrap items-center gap-3 mb-6 font-mono text-xs">
              {parentCategory && (
                <span className="bg-white text-black font-bold px-3 py-1 border-2 border-black shadow-[2px_2px_0px_#000]">
                  {parentCategory.name}
                </span>
              )}
              {subCategory && (
                <span className="bg-black text-white font-bold px-3 py-1 border border-black uppercase tracking-wider">
                  {subCategory.name}
                </span>
              )}
              {post.publishedAt && (
                <span className="flex items-center gap-1.5 text-neutral-700 bg-white border-2 border-black px-3 py-1 font-bold shadow-[2px_2px_0px_#000]">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(post.publishedAt).toLocaleDateString("fa-IR")}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-neutral-700 bg-white border-2 border-black px-3 py-1 font-bold shadow-[2px_2px_0px_#000]">
                <Clock className="w-3.5 h-3.5" />
                زمان مطالعه: {minutes.toLocaleString("fa-IR")} دقیقه
              </span>
            </div>

            <h1
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] text-black tracking-tight mb-8"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              {post.title}
            </h1>

            {post.excerpt && (
              <div className="border-2 border-black bg-white p-6 md:p-8 border-r-8 border-r-[#c8ff00] shadow-[6px_6px_0px_#000]">
                <p
                  className="text-lg md:text-2xl text-neutral-800 leading-relaxed font-bold"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {post.excerpt}
                </p>
              </div>
            )}
          </header>

          <BlogCover slides={slides} />

          {/* بدنه مقاله + فهرست موضوعات استیکی */}
          <div
            className={
              showToc
                ? "grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_320px] gap-6 lg:gap-12 items-start"
                : "max-w-3xl mx-auto"
            }
          >
            {showToc && (
              <aside className="sticky top-[64px] z-30 lg:order-2 lg:top-24 lg:z-10 min-w-0">
                <ArticleToc items={tocItems} />
              </aside>
            )}

            <div className={showToc ? "lg:order-1 min-w-0 max-w-3xl w-full" : "min-w-0"}>
              {slug === "product" ? (
                <ArticlePodcastEmbed
                  embedUrl="https://castbox.fm/app/castbox/player/id6722353/878665421?v=8.22.11&autoplay=0"
                  episodeUrl="https://castbox.fm/vi/878665421"
                  title="شاید مدیر محصول سرنوشت شما هم باشد اما هنوز نمی‌دانید!"
                />
              ) : slug === "ai-pm" ? (
                <ArticlePodcastEmbed
                  embedUrl="https://castbox.fm/app/castbox/player/id4906765/1041244295?v=8.22.11&autoplay=0"
                  episodeUrl="https://castbox.fm/vi/1041244295"
                  title="EP 223 - Hengameh Shams | مزیت رقابتی در بازار هوش مصنوعی | هنوز چی ارزش ساختن داره؟"
                  durationLabel="۸۴ دقیقه · پخش درون صفحه"
                />
              ) : (
                audioSrc && <ArticleAudio src={audioSrc} title={post.audioTitle} />
              )}

              {content && (
                <div
                  className="payload-richtext text-base md:text-lg leading-[2.3] text-neutral-800 space-y-8 font-light"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  <PostBody
                    content={content}
                    hideInlineToc={showToc}
                    currentSlug={slug}
                    slotBeforeH2Index={slug === "ai-pm" ? undefined : 0}
                    slotBeforeFaq={slug === "ai-pm"}
                    middleSlot={
                      slug === "apm-interview-questions" ? (
                        <ArticleVideoEmbed
                          videoId="Afmxp04HMA8"
                          title="موفقیت در مصاحبه APM"
                        />
                      ) : slug === "APM" ? (
                        <ArticlePromoBanner
                          href="/apm-interview-questions"
                          title="مصاحبه دستیار مدیر محصول"
                        />
                      ) : slug === "ai-pm" ? (
                        <ArticleVideoEmbed
                          videoId="-Ky5PX9-cjY"
                          title="کار AI PM یا مدیرمحصول هوش مصنوعی چیه؟ باشگاه مدیران محصول جوان"
                          kicker="ویدیوی مرتبط با مدیر محصول هوش مصنوعی"
                        />
                      ) : undefined
                    }
                  />
                </div>
              )}

              {/* نوار تعامل و اطلاعات پایان متن */}
              <div className="mt-16 pt-8 border-t-2 border-black flex flex-wrap items-center justify-between gap-4 font-mono text-xs font-bold">
                <div className="flex items-center gap-3">
                  <span className="uppercase text-neutral-500">ACTION:</span>
                  <ShareButton title={post.title} text={post.excerpt || ""} />
                </div>

                <div className="font-mono text-neutral-500 uppercase tracking-widest text-[11px]">
                  END OF DISPATCH // PUZZLE CLUB
                </div>
              </div>

              <TelegramCommunityTicket
                location="blog_post"
                title="کارت ورود به گفت‌وگوی مدیران محصول پازل"
                className="mt-10"
              />

              {/* دکمه بازگشت */}
              <div className="mt-12">
                <Link
                  href="/"
                  className="group inline-flex items-center gap-3 border-2 border-black bg-white hover:bg-black hover:text-white px-8 py-4 transition-all shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:-translate-x-1 text-[#c8ff00]" />
                  <span className="text-base font-black">
                    بازگشت به صفحه اصلی ❋
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* کامنت‌ها */}
          <div className="max-w-3xl mx-auto">
            <BlogComments postId={post.id} />
          </div>
        </div>
      </article>
    </main>
  );
}
