import { NextResponse } from "next/server";
import { getBlogCategories } from "@/lib/blog-categories";

export async function GET() {
  const categories = await getBlogCategories();
  return NextResponse.json(
    { categories },
    {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
      },
    },
  );
}
