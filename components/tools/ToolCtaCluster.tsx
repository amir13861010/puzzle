import Link from "next/link";
import TelegramCommunityTicket from "@/components/TelegramCommunityTicket";

export type CtaCardLink = {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  accent?: boolean;
};

type ToolCtaClusterProps = {
  cards: CtaCardLink[];
  ticketLocation: string;
  heading?: string;
};

/**
 * Renders cluster internal-link CTA cards and the Puzzle Telegram community pass.
 */
export default function ToolCtaCluster({
  cards,
  ticketLocation,
  heading = "گام بعدی در پازل (باشگاه مدیران محصول جوان)",
}: ToolCtaClusterProps) {
  return (
    <section className="bg-white py-14 md:py-20 text-black" dir="rtl">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-black/15 pb-4">
          <div>
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-neutral-500">
              [ NEXT STEP // PUZZLE CLUB ]
            </p>
            <h2
              className="text-2xl font-black tracking-tight text-black md:text-4xl"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              {heading}
            </h2>
          </div>
          <Link
            href="/templates"
            className="inline-flex items-center gap-2 border-2 border-black bg-[#f5f5f5] px-4 py-2 text-xs font-black text-black shadow-[3px_3px_0px_#000] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-[#c8ff00] hover:shadow-none md:text-sm"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            <span>مشاهده همه تمپلیت‌ها و ابزارها</span>
            <span aria-hidden="true" className="font-mono">
              ←
            </span>
          </Link>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 ${
            cards.length === 2
              ? "md:grid-cols-2"
              : "md:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`group flex h-full flex-col justify-between border-2 border-black p-6 shadow-[6px_6px_0px_#000] transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none md:p-8 ${
                card.accent ? "bg-[#c8ff00]" : "bg-[#fafafa] hover:bg-white"
              }`}
            >
              <div>
                <span className="inline-block border border-black bg-black px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#c8ff00]">
                  {card.eyebrow}
                </span>
                <h3
                  className="mt-4 text-xl font-black leading-snug text-black md:text-2xl"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {card.title}
                </h3>
                <p
                  className="mt-3 text-sm leading-7 text-neutral-800 md:text-base"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {card.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-black/15 pt-4">
                <span
                  className="text-sm font-black text-black md:text-base"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {card.ctaLabel} ❋
                </span>
                <span
                  aria-hidden="true"
                  className={`grid h-9 w-9 place-items-center border border-black font-mono text-base font-black transition-colors ${
                    card.accent
                      ? "bg-black text-[#c8ff00]"
                      : "bg-[#c8ff00] text-black group-hover:bg-black group-hover:text-[#c8ff00]"
                  }`}
                >
                  ←
                </span>
              </div>
            </Link>
          ))}
        </div>

        <TelegramCommunityTicket
          location={ticketLocation}
          title="پرسش درباره پیاده‌سازی در تیم؟ کارت ورود به جمع مدیران محصول جوان"
          className="mt-10 md:mt-12"
        />
      </div>
    </section>
  );
}
