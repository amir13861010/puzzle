"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import type { ArticleTocItem } from "@/lib/article-headings";

const SCROLL_OFFSET_PX = 148;

export default function ArticleToc({ items }: { items: ArticleTocItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (items.length === 0) return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      let current = elements[0].id;

      for (const el of elements) {
        if (el.getBoundingClientRect().top <= SCROLL_OFFSET_PX) {
          current = el.id;
        } else {
          break;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        const last = elements[elements.length - 1];
        if (last.getBoundingClientRect().top < window.innerHeight) {
          current = last.id;
        }
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    const onHashChange = () => {
      const hashId = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (hashId && items.some((item) => item.id === hashId)) {
        setActiveId(hashId);
      }
    };

    updateActive();
    onHashChange();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [items]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !activeId) return;
    if (window.innerWidth < 1024) return;

    const activeLink = nav.querySelector<HTMLAnchorElement>(
      `a[data-toc-id="${CSS.escape(activeId)}"]`,
    );
    if (!activeLink) return;

    const navRect = nav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const padding = 24;

    if (linkRect.top < navRect.top + padding) {
      nav.scrollBy({
        top: linkRect.top - navRect.top - padding,
        behavior: "smooth",
      });
    } else if (linkRect.bottom > navRect.bottom - padding) {
      nav.scrollBy({
        top: linkRect.bottom - navRect.bottom + padding,
        behavior: "smooth",
      });
    }
  }, [activeId]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setMobileOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  if (items.length === 0) return null;

  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div ref={rootRef} className="relative" style={{ fontFamily: "var(--font-doran)" }}>
      {/* هدر موبایل: نوار استیکی جمع‌وجور با پیش‌نمایش بخش فعال */}
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="article-toc-nav"
        onClick={() => setMobileOpen((prev) => !prev)}
        className="lg:hidden w-full flex items-center justify-between gap-3 bg-white/95 backdrop-blur-md border-2 border-black px-3.5 py-2.5 shadow-[4px_4px_0px_#000] text-right transition-colors active:bg-neutral-50"
      >
        <span className="min-w-0 flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-black text-[#c8ff00]">
            <List className="w-4 h-4" />
          </span>
          <span className="min-w-0 flex flex-col">
            <span className="text-xs font-black text-black leading-tight">
              فهرست نوشته
            </span>
            <span className="truncate text-[11px] font-medium text-neutral-600 leading-tight mt-0.5">
              {activeItem.title}
            </span>
          </span>
        </span>

        <span className="flex items-center gap-2 shrink-0">
          <span className="bg-[#c8ff00] border border-black px-2 py-0.5 font-mono text-[11px] font-bold text-black">
            {items.length.toLocaleString("fa-IR")}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-black transition-transform duration-200 ${
              mobileOpen ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {/* عنوان دسکتاپ */}
      <div className="hidden lg:flex items-center justify-between gap-3 pb-3 mb-3 border-b border-black/15">
        <div className="text-base font-black text-black tracking-tight">
          فهرست نوشته
        </div>
        <span className="font-mono text-[11px] font-bold text-neutral-500">
          {items.length.toLocaleString("fa-IR")} بخش
        </span>
      </div>

      {/* لیست لینک‌های فهرست: دراور بازشونده در موبایل + سایدبار استیکی تمیز در دسکتاپ */}
      <nav
        id="article-toc-nav"
        ref={navRef}
        aria-label="فهرست نوشته"
        className={`${
          mobileOpen
            ? "block absolute inset-x-0 top-full mt-2 z-40 bg-white border-2 border-black shadow-[6px_6px_0px_#000] max-h-[58vh] overflow-y-auto overscroll-contain p-2.5 space-y-1"
            : "hidden"
        } lg:block lg:static lg:bg-transparent lg:border-0 lg:border-r lg:border-black/15 lg:shadow-none lg:max-h-[calc(100vh-10.5rem)] lg:overflow-y-auto lg:overscroll-contain lg:p-0 lg:pl-2 lg:space-y-0.5`}
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-toc-id={item.id}
              aria-current={isActive ? "location" : undefined}
              onClick={() => {
                setActiveId(item.id);
                setMobileOpen(false);
              }}
              className={`block py-2 pr-3.5 pl-2.5 text-[13.5px] leading-relaxed transition-colors border-r-2 -mr-[1px] ${
                isActive
                  ? "border-black bg-[#c8ff00]/45 font-bold text-black"
                  : "border-transparent text-neutral-600 hover:text-black hover:border-black/40 hover:bg-black/[0.03]"
              }`}
            >
              {item.title}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
