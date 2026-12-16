import Link from "next/link";
import type { Metadata } from "next";
import { getCoaching } from "@/lib/data";

export const metadata: Metadata = {
  title: "کوچ اختصاصی",
  description: "جلسات یک‌به‌یک مدیریت محصول با پازل. برای هماهنگی وقت، از صفحه ارتباط با ما استفاده کن.",
  keywords: ["کوچینگ مدیریت محصول", "کوچ اختصاصی پازل", "جلسه یک به یک"],
  alternates: { canonical: "/coaching" },
};

export const revalidate = 60;

export default async function CoachingPage() {
  const items = (await getCoaching()) ?? [];
  const main = items[0];
  const title = main?.title || "کوچ اختصاصی مدیریت محصول";
  const description =
    main?.description ||
    "جلسات اختصاصی و یک‌به‌یک مدیریت محصول با متخصصین پازل. جایی که فقط تمرکز روی تو و چالش‌های واقعیته.";

  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white" dir="rtl">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 select-none overflow-hidden">
          <div
            className="absolute -top-[6%] -right-[4%] text-[24vw] font-black leading-none tracking-tighter whitespace-nowrap text-white/[0.04] uppercase"
            style={{ fontFamily: "var(--font-display)" }}
          >
            COACHING
          </div>
        </div>
        <div className="relative z-10 mx-auto grid max-w-[1400px] gap-12 px-6 pt-32 pb-24 md:grid-cols-12 md:px-12 md:pt-40">
          <div className="md:col-span-7">
            <nav className="mb-10 flex items-center gap-2 font-mono text-xs tracking-widest text-white/40 uppercase">
              <Link href="/" className="hover:text-white">
                HOME
              </Link>
              <span>/</span>
              <span className="text-white">COACHING</span>
            </nav>
            <h1
              className="font-black leading-[1.1] tracking-tight"
              style={{ fontFamily: "var(--font-doran)", fontSize: "clamp(2.4rem, 5vw, 5rem)" }}
            >
              {title}
            </h1>
            <p
              className="mt-8 max-w-2xl whitespace-pre-line text-white/75"
              style={{ fontFamily: "var(--font-doran)", fontSize: "clamp(1rem, 1.3vw, 1.25rem)", lineHeight: "2.1" }}
            >
              {description}
            </p>
            <Link
              href="/contact"
              className="mt-12 inline-flex border border-white/20 px-6 py-4 font-mono text-sm font-bold tracking-widest transition-colors hover:border-[#c8ff00] hover:bg-[#c8ff00] hover:text-black"
            >
              هماهنگی جلسه
            </Link>
          </div>
          {main?.image_url && (
            <div className="md:col-span-5">
              <div className="aspect-[3/4] overflow-hidden border border-white/10 bg-neutral-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={main.image_url} alt={main.alt || title} className="h-full w-full object-cover grayscale contrast-105" />
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
