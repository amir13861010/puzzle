import type { FaqSchemaItem } from "@/lib/jsonld";

type ToolFaqSectionProps = {
  items: FaqSchemaItem[];
  title?: string;
};

/**
 * SSR-native expandable FAQ accordion using <details>/<summary> in Puzzle's Neo-Brutalist style.
 */
export default function ToolFaqSection({
  items,
  title = "سوالات متداول",
}: ToolFaqSectionProps) {
  if (!items.length) return null;

  return (
    <section
      className="border-t-2 border-b-2 border-black bg-[#f5f5f5] py-14 md:py-20 text-black relative overflow-hidden"
      dir="rtl"
    >
      <div className="pointer-events-none absolute inset-0 select-none overflow-hidden">
        <div
          className="absolute -top-[10%] -left-[4%] text-[20vw] font-black leading-none tracking-tighter whitespace-nowrap text-black/[0.03] uppercase"
          style={{ fontFamily: "var(--font-display)" }}
        >
          FAQ
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="mb-8 md:mb-12">
          <div className="mb-4 flex items-center justify-between border-b border-black/20 pb-3 font-mono text-xs font-black uppercase tracking-widest text-neutral-600">
            <span>[ FAQ // SSR ]</span>
            <span>QUESTIONS &amp; ANSWERS</span>
          </div>
          <h2
            className="text-3xl font-black tracking-tight text-black md:text-5xl"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {title} ❋
          </h2>
        </div>

        <div className="border-t-2 border-black">
          {items.map((item, index) => (
            <details
              key={item.question}
              open={index === 0}
              className="group border-b-2 border-black bg-white open:bg-[#fafafa]"
            >
              <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-5 text-right transition-colors hover:bg-black hover:text-white md:gap-8 md:px-6 md:py-7 [&::-webkit-details-marker]:hidden">
                <span
                  className="shrink-0 text-2xl font-black leading-none text-black/20 transition-colors group-hover:text-[#c8ff00]/60 md:text-4xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className="flex-1 text-base font-black leading-snug md:text-xl"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {item.question}
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 font-mono text-2xl font-black leading-none transition-transform duration-200 group-open:rotate-45 md:text-3xl"
                >
                  +
                </span>
              </summary>
              <div className="px-4 pb-6 pr-12 md:px-6 md:pb-8 md:pr-20">
                <div className="border-r-4 border-[#c8ff00] pr-4 md:pr-6">
                  <p
                    className="text-sm leading-8 text-neutral-800 md:text-base md:leading-9"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {item.answer}
                  </p>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
