import { unstable_cache } from "next/cache";
import { getPayloadClient } from "@/lib/payload";
import { buildLlmsTxt } from "@/lib/llms";

export const revalidate = 3600;

const getLlmsTxtBody = unstable_cache(
  async () => {
    const payload = await getPayloadClient();
    const [courses, products, posts] = await Promise.all([
      payload.find({
        collection: "courses",
        limit: 1000,
        depth: 0,
        pagination: false,
        sort: "sort_order",
        select: { slug: true, title_fa: true },
      }),
      payload.find({
        collection: "products",
        limit: 1000,
        depth: 0,
        pagination: false,
        sort: "-createdAt",
        select: { id: true, name: true },
      }),
      payload.find({
        collection: "posts",
        where: { status: { equals: "published" } },
        limit: 1000,
        depth: 0,
        pagination: false,
        sort: "-publishedAt",
        select: { slug: true, title: true },
      }),
    ]);

    return buildLlmsTxt({
      courses: courses.docs as unknown as Array<{ slug?: string | null; title_fa?: string | null }>,
      products: products.docs as unknown as Array<{ id?: string | number | null; name?: string | null }>,
      posts: posts.docs as unknown as Array<{ slug?: string | null; title?: string | null }>,
    });
  },
  ["llms-txt-body-v1"],
  { revalidate: 3600, tags: ["payload", "blog"] },
);

export async function GET() {
  try {
    const body = await getLlmsTxtBody();

    return new Response(body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new Response(buildLlmsTxt(), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  }
}
