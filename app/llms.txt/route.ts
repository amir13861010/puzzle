import { getPayloadClient } from "@/lib/payload";
import { buildLlmsTxt } from "@/lib/llms";

export const revalidate = 300;

export async function GET() {
  try {
    const payload = await getPayloadClient();
    const [courses, products, posts] = await Promise.all([
      payload.find({ collection: "courses", limit: 1000, sort: "sort_order" }),
      payload.find({ collection: "products", limit: 1000, sort: "-createdAt" }),
      payload.find({
        collection: "posts",
        where: { status: { equals: "published" } },
        limit: 1000,
        sort: "-publishedAt",
      }),
    ]);

    const body = buildLlmsTxt({
      courses: courses.docs as unknown as Array<{ slug?: string | null; title_fa?: string | null }>,
      products: products.docs as unknown as Array<{ id?: string | number | null; name?: string | null }>,
      posts: posts.docs as unknown as Array<{ slug?: string | null; title?: string | null }>,
    });

    return new Response(body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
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
