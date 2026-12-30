import { unstable_cache } from "next/cache";
import { getPayloadClient } from "@/lib/payload";
import type { BlogCategory } from "@/components/BlogMegaMenu";

function relationId(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return id == null ? null : String(id);
  }
  return String(value);
}

async function loadBlogCategories(): Promise<BlogCategory[]> {
  const payload = await getPayloadClient();

  const [categories, posts] = await Promise.all([
    payload.find({
      collection: "post_categories",
      limit: 200,
      depth: 0,
      pagination: false,
      sort: "name",
      select: {
        name: true,
        slug: true,
        parent: true,
      },
    }),
    payload.find({
      collection: "posts",
      where: { status: { equals: "published" } },
      limit: 1000,
      depth: 0,
      pagination: false,
      sort: "-publishedAt",
      select: {
        title: true,
        slug: true,
        subCategory: true,
      },
    }),
  ]);

  const postsBySubcategory = new Map<string, Array<{ id: string; title: string; slug: string }>>();
  for (const post of posts.docs) {
    const subcategoryId = relationId(post.subCategory);
    if (!subcategoryId) continue;
    const grouped = postsBySubcategory.get(subcategoryId) ?? [];
    grouped.push({ id: String(post.id), title: post.title, slug: post.slug });
    postsBySubcategory.set(subcategoryId, grouped);
  }

  const parents = categories.docs.filter((cat) => !cat.parent);

  return parents.map((parent) => ({
    id: String(parent.id),
    name: parent.name,
    slug: parent.slug,
    children: categories.docs
      .filter((cat) => relationId(cat.parent) === String(parent.id))
      .map((child) => ({
        id: String(child.id),
        name: child.name,
        slug: child.slug,
        posts: postsBySubcategory.get(String(child.id)) ?? [],
      })),
  }));
}

export const getBlogCategories = unstable_cache(loadBlogCategories, ["blog-categories"], {
  revalidate: 3600,
  tags: ["payload", "blog"],
});
