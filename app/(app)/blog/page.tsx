import Link from "next/link";
import type { Metadata } from "next";
import { getPayloadClient } from "@/lib/payload";
import { asMedia, mediaUrl } from "@/lib/media";

export const metadata: Metadata = {
  title: "مجله پازل",
  description: "یادداشت‌ها و مقاله‌های پازل درباره مدیریت محصول، طراحی و ساختن.",
  keywords: ["مجله پازل", "مقاله مدیریت محصول", "یادداشت پازل"],
  alternates: { canonical: "/blog" },
};

export const revalidate = 60;

type PostCard = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  publishedAt?: string | null;
  coverImage?: unknown;
};

export default async function BlogIndexPage() {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "posts",
    where: { status: { equals: "published" } },
    sort: "-publishedAt",
    limit: 100,
    depth: 1,
  });
  const posts = result.docs as unknown as PostCard[];

  return (
    <main className="bg-[#f5f5f5] text-black overflow-x-hidden font-sans" dir="rtl">
      <section className="relative overflow-hidden border-b-2 border-black bg-black text-white">
        <div className="pointer-events-none absolute inset-0 select-none overflow-hidden">
          <div
            className="absolute -top-[8%] -left-[3%] text-[28vw] font-black leading-none tracking-tighter whitespace-nowrap text-white/[0.03] uppercase"
            style={{ fontFamily: "var(--font-display)" }}
          >
            DISPATCH
          </div>
        </div>
        <div className="relative z-10 mx-auto max-w-[1400px] px-6 pt-32 pb-16 md:px-12 md:pt-40 md:pb-24">
          <nav className="mb-10 flex items-center gap-2 font-mono text-xs tracking-widest text-white/40 uppercase md:mb-14">
            <Link href="/" className="hover:text-white">
              HOME
            </Link>
            <span>/</span>
            <span className="text-white">BLOG</span>
          </nav>
          <h1
            className="mb-6 font-black leading-none tracking-tight text-white"
            style={{ fontFamily: "var(--font-doran)", fontSize: "clamp(2.5rem, 6vw, 6rem)" }}
          >
            مجله
          </h1>
          <p className="font-mono text-[10px] tracking-[0.3em] text-white/50 uppercase md:text-xs">
            ESSAYS · {posts.length.toLocaleString("fa-IR")} NOTES
          </p>
        </div>
      </section>

      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          {posts.length === 0 ? (
            <div className="border-2 border-black bg-[#f5f5f5] p-16 text-center">
              <p style={{ fontFamily: "var(--font-doran)" }}>هنوز مقاله‌ای منتشر نشده.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => {
                const image = mediaUrl(asMedia(post.coverImage));
                return (
                  <Link key={post.id} href={`/${post.slug}`} className="group border-2 border-black bg-white shadow-[6px_6px_0px_#000] transition-transform hover:translate-x-1 hover:translate-y-1 hover:shadow-none">
                    <div className="aspect-[16/10] overflow-hidden border-b-2 border-black bg-neutral-100">
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={image} alt="" className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:grayscale-0" />
                      ) : (
                        <div className="grid h-full place-items-center font-mono text-xs text-black/30">NO COVER</div>
                      )}
                    </div>
                    <div className="p-5">
                      {post.publishedAt && (
                        <p className="mb-3 font-mono text-[11px] font-bold text-neutral-500">
                          {new Date(post.publishedAt).toLocaleDateString("fa-IR")}
                        </p>
                      )}
                      <h2 className="text-2xl font-black leading-snug" style={{ fontFamily: "var(--font-doran)" }}>
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="mt-3 line-clamp-3 text-sm leading-7 text-neutral-700" style={{ fontFamily: "var(--font-doran)" }}>
                          {post.excerpt}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
