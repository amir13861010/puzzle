"use client";

import { useState } from "react";
import { Check, Copy, FileText, Code2, Sparkles } from "lucide-react";
import type { TemplatePageContent } from "@/lib/templates-data";
import { useCopyFeedback } from "@/components/tools/useCopyFeedback";

type TemplateWorkbenchProps = {
  content: TemplatePageContent;
};

/**
 * Interactive template viewer with filled-example vs blank-template switch and one-click Markdown/Notion copy.
 */
export default function TemplateWorkbench({ content }: TemplateWorkbenchProps) {
  const [mode, setMode] = useState<"filled" | "blank">("filled");
  const [view, setView] = useState<"structured" | "markdown">("structured");
  const { copied, copy } = useCopyFeedback(`template_${content.slug}`);

  const activeVariant = mode === "filled" ? content.filledExample : content.blankTemplate;
  const copyPayload = `${activeVariant.markdown}\n\nمنبع: پازل (باشگاه مدیران محصول جوان) | puzzleio.ir${content.path}`;

  return (
    <div className="space-y-6" dir="rtl">
      {/* نوار کنترل بالای ابزار */}
      <div className="border-2 border-black bg-white p-4 shadow-[6px_6px_0px_#000] md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* سوییچ بین مثال پرشده واقعی و قالب خالی */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMode("filled")}
              className={`inline-flex min-h-[44px] items-center gap-2 border-2 border-black px-4 py-2 text-xs font-black transition-all md:text-sm ${
                mode === "filled"
                  ? "bg-[#c8ff00] text-black shadow-[3px_3px_0px_#000]"
                  : "bg-[#f5f5f5] text-black hover:bg-white"
              }`}
              style={{ fontFamily: "var(--font-doran)" }}
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{content.filledExample.label}</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("blank")}
              className={`inline-flex min-h-[44px] items-center gap-2 border-2 border-black px-4 py-2 text-xs font-black transition-all md:text-sm ${
                mode === "blank"
                  ? "bg-[#c8ff00] text-black shadow-[3px_3px_0px_#000]"
                  : "bg-[#f5f5f5] text-black hover:bg-white"
              }`}
              style={{ fontFamily: "var(--font-doran)" }}
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{content.blankTemplate.label}</span>
            </button>
          </div>

          {/* تغییر نما و دکمه کپی یک‌کلیک */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex border-2 border-black bg-[#f5f5f5] p-0.5">
              <button
                type="button"
                onClick={() => setView("structured")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors ${
                  view === "structured"
                    ? "bg-black text-white"
                    : "text-neutral-700 hover:text-black"
                }`}
                style={{ fontFamily: "var(--font-doran)" }}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نمای ساختاریافته</span>
              </button>
              <button
                type="button"
                onClick={() => setView("markdown")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors ${
                  view === "markdown"
                    ? "bg-black text-white"
                    : "text-neutral-700 hover:text-black"
                }`}
                style={{ fontFamily: "var(--font-doran)" }}
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Markdown</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => copy(copyPayload)}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-black px-5 py-2 text-xs font-black transition-all shadow-[4px_4px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none md:text-sm ${
                copied
                  ? "bg-[#c8ff00] text-black"
                  : "bg-black text-white hover:bg-[#c8ff00] hover:text-black"
              }`}
              style={{ fontFamily: "var(--font-doran)" }}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  <span>کپی شد! آماده Paste در Notion</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>کپی برای Markdown / Notion</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* خلاصه وضعیت فعلی */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/15 pt-4">
          <p
            className="text-sm leading-7 text-neutral-700 md:text-base"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {activeVariant.summary}
          </p>
          <span className="shrink-0 border border-black bg-[#f5f5f5] px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-widest text-black">
            {activeVariant.badge}
          </span>
        </div>
      </div>

      {/* بدنه قالب (SSR-friendly در حالت پیش‌فرض) */}
      {view === "structured" ? (
        <div className="space-y-4">
          {activeVariant.sections.map((section, index) => (
            <article
              key={`${mode}-${section.heading}`}
              className="border-2 border-black bg-white p-5 shadow-[5px_5px_0px_#000] md:p-7"
            >
              <div className="mb-3 flex items-center justify-between gap-3 border-b border-black/15 pb-3">
                <h2
                  className="text-lg font-black leading-snug text-black md:text-2xl"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {section.heading}
                </h2>
                <span className="shrink-0 bg-[#c8ff00] px-2 py-0.5 font-mono text-[10px] font-black text-black border border-black">
                  SEC {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              {section.body && (
                <p
                  className="text-sm leading-8 text-neutral-800 md:text-base md:leading-9"
                  style={{ fontFamily: "var(--font-doran)" }}
                >
                  {section.body}
                </p>
              )}

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-2 space-y-2.5">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-3 text-sm leading-8 text-neutral-800 md:text-base"
                      style={{ fontFamily: "var(--font-doran)" }}
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-2 w-2 shrink-0 border border-black bg-[#c8ff00]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="border-2 border-black bg-[#111] p-5 text-white shadow-[6px_6px_0px_#000] md:p-7">
          <div className="mb-3 flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[11px] text-[#c8ff00]">
            <span>MARKDOWN / NOTION SOURCE</span>
            <span dir="ltr">puzzleio.ir{content.path}</span>
          </div>
          <pre
            dir="rtl"
            className="overflow-x-auto whitespace-pre-wrap text-xs leading-7 text-neutral-100 md:text-sm"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {copyPayload}
          </pre>
        </div>
      )}
    </div>
  );
}
