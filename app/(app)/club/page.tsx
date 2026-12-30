import CoursesCatalog from "@/components/CoursesCatalog";
import FAQ from "@/components/sections/FAQ";
import TelegramCommunityTicket from "@/components/TelegramCommunityTicket";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "معرفی باشگاه مدیران محصول جوان",
  description:
    "باشگاه مدیران محصول جوان خانهٔ کسانی است که در دنیای محصول کار می‌کنند یا می‌خواهند وارد آن شوند؛ با دوره‌ها، جامعه و مسیر یادگیری مدیریت محصول.",
  keywords: ["باشگاه مدیران محصول جوان", "معرفی باشگاه", "دوره مدیریت محصول", "آموزش محصول"],
  alternates: { canonical: "/club" },
};

export const revalidate = 3600;

function ClubIntro() {
  return (
    <section className="bg-[#f5f5f5] text-black border-b-2 border-black py-16 md:py-24" dir="rtl">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <p className="font-mono text-[10px] md:text-xs tracking-[0.3em] uppercase text-black/50 mb-6">
          ABOUT THE CLUB
        </p>
        <h2
          className="font-black tracking-tight mb-8 max-w-4xl"
          style={{ fontFamily: "var(--font-doran)", fontSize: "clamp(1.75rem, 3.4vw, 3.25rem)" }}
        >
          باشگاه مدیران محصول جوان چیست؟
        </h2>
        <div
          className="max-w-3xl space-y-6 text-neutral-800"
          style={{ fontFamily: "var(--font-doran)", fontSize: "clamp(1rem, 1.2vw, 1.2rem)", lineHeight: "2.15" }}
        >
          <p>
            باشگاه مدیران محصول جوان خانهٔ کسانی است که در دنیای محصول کار می‌کنند یا می‌خواهند وارد آن
            شوند. اینجا مدیریت محصول، طراحی محصول، هوش مصنوعی، توسعهٔ محصول و راه‌اندازی کسب‌وکار را با
            تمرین و تجربهٔ واقعی یاد می‌گیریم.
          </p>
          <p>
            باشگاه از جامعه‌ای از مدیران و متخصصان حوزهٔ محصول تشکیل شده است. فقط درس نمی‌دهیم؛ تجربه‌ها،
            شکست‌ها و چالش‌های واقعی کار محصول را هم با هم بررسی می‌کنیم. دوره‌ها بر پایهٔ منابع معتبر
            طراحی می‌شوند و محتوای هر دوره پیش از برگزاری به تأیید صاحب‌نظران می‌رسد.
          </p>
        </div>
        <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            "مدیریت محصول",
            "طراحی محصول",
            "هوش مصنوعی",
            "توسعهٔ محصول",
            "بیزینس و راه‌اندازی محصول",
            "جامعه و کوچینگ",
          ].map((item) => (
            <li
              key={item}
              className="border-2 border-black bg-white px-5 py-4 font-black shadow-[4px_4px_0px_#000]"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              {item}
            </li>
          ))}
        </ul>
        <TelegramCommunityTicket location="club_intro" className="mt-10" />
      </div>
    </section>
  );
}

export default function ClubCoursesPage() {
  return (
    <CoursesCatalog
      type="club"
      title="معرفی باشگاه مدیران محصول جوان"
      intro={<ClubIntro />}
      after={<FAQ />}
    />
  );
}
