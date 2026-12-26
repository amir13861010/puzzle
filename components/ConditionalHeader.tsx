"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import type { BlogCategory } from "@/components/BlogMegaMenu";

export default function ConditionalHeader({
  blogCategories,
}: {
  blogCategories: BlogCategory[];
}) {
  const pathname = usePathname();

  // توی این مسیرها هدر نشون نده
  if (pathname?.startsWith("/admin")) return null;
  if (pathname?.startsWith("/login")) return null;

  return <Header blogCategories={blogCategories} />;
}
