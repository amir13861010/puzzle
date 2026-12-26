"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpLeft,
  BookOpen,
  ChevronDown,
  House,
  Puzzle,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import type { BlogCategory } from "@/components/BlogMegaMenu";

const tabs = [
  { href: "/", label: "خانه", icon: House, match: (path: string) => path === "/" },
  {
    href: "/store",
    label: "فروشگاه",
    icon: ShoppingBag,
    match: (path: string) => path === "/store" || path.startsWith("/store/"),
  },
  {
    href: "/puzzle",
    label: "پازل",
    icon: Puzzle,
    match: (path: string) => path === "/puzzle",
  },
  {
    href: "/club",
    label: "باشگاه",
    icon: Users,
    match: (path: string) => path === "/club",
  },
  {
    href: "/blog",
    label: "بلاگ",
    icon: BookOpen,
    match: isBlogPath,
  },
] as const;

const reservedRoots = new Set([
  "store",
  "puzzle",
  "club",
  "blog",
  "about",
  "contact",
  "coaching",
  "checkout",
  "courses",
  "admin",
  "login",
]);

function isBlogPath(path: string) {
  if (path === "/blog" || path.startsWith("/blog/")) return true;
  const parts = path.split("/").filter(Boolean);
  return parts.length === 1 && !reservedRoots.has(parts[0]);
}

export default function MobileMenu({
  blogCategories,
}: {
  blogCategories: BlogCategory[];
}) {
  const pathname = usePathname() || "/";
  const [blogOpen, setBlogOpen] = useState(false);

  useEffect(() => {
    setBlogOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!blogOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setBlogOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [blogOpen]);

  return (
    <>
      <button
        type="button"
        aria-label="بستن منوی بلاگ"
        tabIndex={blogOpen ? 0 : -1}
        onClick={() => setBlogOpen(false)}
        className={`fixed inset-0 z-50 bg-black/55 transition-opacity duration-150 lg:hidden motion-reduce:transition-none ${
          blogOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <section
        id="mobile-blog-menu"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-blog-title"
        aria-hidden={!blogOpen}
        inert={!blogOpen}
        dir="rtl"
        className={`fixed bottom-[calc(6.45rem+env(safe-area-inset-bottom,0px))] left-1/2 z-[70] flex max-h-[calc(100dvh-8.8rem)] w-[calc(100%-1rem)] max-w-[26rem] -translate-x-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#10120f] text-white shadow-[0_24px_70px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.12)] transition-[opacity,transform] duration-100 ease-out lg:hidden motion-reduce:transition-none ${
          blogOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
            <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="mb-1 font-mono text-[9px] font-bold tracking-[0.22em] text-[#c8ff00]/75" dir="ltr">
                  PUZZLE JOURNAL
                </p>
                <h2 id="mobile-blog-title" className="text-lg font-black">مطالب بلاگ</h2>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/blog"
                  onClick={() => setBlogOpen(false)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#c8ff00] px-3 text-xs font-black text-black shadow-[0_3px_0_#819d00] transition-transform active:translate-y-0.5 active:shadow-none"
                >
                  همه مقاله‌ها
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  aria-label="بستن"
                  onClick={() => setBlogOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className="min-h-0 overflow-y-auto overscroll-contain p-4">
              {blogCategories.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-white/45">
                  هنوز دسته‌بندی‌ای اضافه نشده
                </p>
              ) : (
                <div className="space-y-3">
                  {blogCategories.map((category, index) => (
                    <section
                      key={category.id}
                      className="overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.055] to-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    >
                      <div className="flex items-center gap-3 px-4 pb-2.5 pt-3.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#c8ff00] text-[10px] font-black text-black shadow-[0_3px_0_#819d00]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="text-sm font-extrabold">{category.name}</h3>
                      </div>
                      {category.children.length > 0 && (
                        <div className="space-y-3 px-4 pb-4">
                          {category.children.map((child) => (
                            <div key={child.id} className="border-t border-white/[0.07] pt-3">
                              <h4 className="mb-1.5 text-[11px] font-bold text-white/50">
                                {child.name}
                              </h4>
                              {child.posts.length > 0 ? (
                                <ul className="space-y-0.5">
                                  {child.posts.map((post) => (
                                    <li key={post.id}>
                                      <Link
                                        href={`/${post.slug}`}
                                        onClick={() => setBlogOpen(false)}
                                        className="group flex min-h-9 items-center justify-between gap-3 rounded-lg px-2 text-xs leading-6 text-white/75 transition-colors hover:bg-white/[0.05] hover:text-[#c8ff00]"
                                      >
                                        <span>{post.title}</span>
                                        <ArrowUpLeft className="h-3.5 w-3.5 shrink-0 text-white/30 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#c8ff00]" aria-hidden="true" />
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-[11px] text-white/30">مقاله‌ای منتشر نشده</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              )}
            </div>
      </section>

      <nav
        className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] left-1/2 z-[80] w-[calc(100%-1.25rem)] max-w-[26rem] -translate-x-1/2 lg:hidden"
        aria-label="منوی اصلی"
        dir="rtl"
      >
        <div className="relative rounded-[1.55rem]">
          <div
            aria-hidden="true"
            className="absolute inset-x-2.5 -bottom-2 h-4 rounded-b-[1.4rem] border-x border-b border-white/10 bg-gradient-to-b from-[#11140f] to-[#050604] shadow-[0_10px_18px_rgba(0,0,0,0.3)]"
          />
          <div className="relative rounded-[1.55rem] border border-white/20 bg-gradient-to-b from-[#30332d] via-[#181a16] to-[#0b0d0a] p-1.5 shadow-[0_16px_30px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.2),inset_0_-2px_0_rgba(0,0,0,0.55)] ring-1 ring-black/15 backdrop-blur-2xl supports-[backdrop-filter]:bg-[#171a16]/85">
            <ul className="grid grid-cols-5 items-center gap-1">
              {tabs.map((tab) => {
                const active = tab.match(pathname);
                const blogTab = tab.href === "/blog";
                const selected = active || (blogTab && blogOpen);
                const Icon = tab.icon;
                const className = `relative flex min-h-[4.45rem] touch-manipulation flex-col items-center justify-center gap-2.5 rounded-[1.1rem] border px-1 pt-2 pb-1.5 text-[0.68rem] font-extrabold leading-none tracking-tight transition-[background-color,color,transform,box-shadow] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8ff00] motion-reduce:transition-none ${
                  selected
                    ? "-translate-y-1 border-[#efffa4] bg-[#c8ff00] text-[#111] shadow-[0_5px_0_#819d00,0_10px_18px_rgba(200,255,0,0.22),inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-2px_0_rgba(76,100,0,0.2)] active:translate-y-0 active:shadow-[0_2px_0_#819d00,0_4px_8px_rgba(200,255,0,0.18),inset_0_1px_0_rgba(255,255,255,0.6)]"
                    : "border-white/[0.04] bg-gradient-to-b from-white/[0.055] to-white/[0.015] text-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_-2px_0_rgba(0,0,0,0.24)] hover:border-white/10 hover:from-white/[0.1] hover:text-white"
                }`;

                return (
                  <li key={tab.href} className="min-w-0">
                    {blogTab ? (
                      <button
                        type="button"
                        aria-expanded={blogOpen}
                        aria-controls="mobile-blog-menu"
                        onClick={() => setBlogOpen((open) => !open)}
                        className={`${className} w-full`}
                      >
                        {selected && (
                          <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0 h-px bg-white" />
                        )}
                        <span className="relative z-10 grid h-[1.2rem] w-[1.2rem] place-items-center">
                          <Icon aria-hidden="true" className="h-[1.2rem] w-[1.2rem]" strokeWidth={selected ? 2.5 : 1.9} />
                        </span>
                        <span className="relative z-10 mt-0.5 flex items-center gap-0.5 truncate leading-none">
                          {tab.label}
                          <ChevronDown className={`h-3 w-3 transition-transform ${blogOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                        </span>
                      </button>
                    ) : (
                      <Link href={tab.href} aria-current={active ? "page" : undefined} className={className}>
                        {active && (
                          <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0 h-px bg-white" />
                        )}
                        <span className="relative z-10 grid h-[1.2rem] w-[1.2rem] place-items-center">
                          <Icon aria-hidden="true" className="h-[1.2rem] w-[1.2rem]" strokeWidth={active ? 2.5 : 1.9} />
                        </span>
                        <span className="relative z-10 mt-0.5 truncate leading-none">{tab.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
}
