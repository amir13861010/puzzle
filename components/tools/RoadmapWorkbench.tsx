"use client";

import { useState } from "react";
import { Check, Code2, Columns3, Copy, FileText, Sparkles } from "lucide-react";
import { ROADMAP_DATA, type RoadmapColumnKey, type TemplatePageContent } from "@/lib/templates-data";
import { useCopyFeedback } from "@/components/tools/useCopyFeedback";

type RoadmapWorkbenchProps = {
  content: TemplatePageContent;
};

const COLUMN_THEME: Record<RoadmapColumnKey, { headerBg: string; badge: string }> = {
  now: {
    headerBg: "bg-[#c8ff00] text-black",
    badge: "bg-black text-[#c8ff00]",
  },
  next: {
    headerBg: "bg-black text-white",
    badge: "bg-[#c8ff00] text-black",
  },
  later: {
    headerBg: "bg-[#f5f5f5] text-black",
    badge: "bg-white text-black",
  },
};

/**
 * Interactive Now / Next / Later roadmap board with filled-example vs blank switch and Markdown copy.
 */
export default function RoadmapWorkbench({ content }: RoadmapWorkbenchProps) {
  const [mode, setMode] = useState<"filled" | "blank">("filled");
  const [view, setView] = useState<"board" | "markdown">("board");
  const { copied, copy } = useCopyFeedback("template_roadmap");

  const activeVariant = mode === "filled" ? content.filledExample : content.blankTemplate;
  const columns = mode === "filled" ? ROADMAP_DATA.filledColumns : ROADMAP_DATA.blankColumns;
  const copyPayload = `${activeVariant.markdown}\n\nمنبع: پازل (باشگاه مدیران محصول جوان) | puzzleio.ir${content.path}`;

  return (
    <div className="space-y-6" dir="rtl">
      <div className="border-2 border-black bg-white p-4 shadow-[6px_6px_0px_#000] md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex border-2 border-black bg-[#f5f5f5] p-0.5">
              <button
                type="button"
                onClick={() => setView("board")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors ${
                  view === "board"
                    ? "bg-black text-white"
                    : "text-neutral-700 hover:text-black"
                }`}
                style={{ fontFamily: "var(--font-doran)" }}
              >
                <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نمای بورد</span>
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

      {view === "board" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {columns.map((col) => {
            const theme = COLUMN_THEME[col.key];
            return (
              <section
                key={`${mode}-${col.key}`}
                className="flex flex-col border-2 border-black bg-white shadow-[6px_6px_0px_#000]"
              >
                <header className={`border-b-2 border-black p-5 ${theme.headerBg}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-mono text-sm font-black uppercase tracking-wider">
                      {col.label}
                    </h2>
                    <span
                      className={`border border-black px-2 py-0.5 font-mono text-[10px] font-black ${theme.badge}`}
                    >
                      {col.items.length} ITEMS
                    </span>
                  </div>
                  <p
                    className="mt-2 text-xs font-bold opacity-85"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {col.horizon}
                  </p>
                  <p
                    className="mt-1 text-xs leading-6 opacity-80"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {col.description}
                  </p>
                </header>

                <div className="flex-1 space-y-4 bg-[#fafafa] p-4 md:p-5">
                  {col.items.map((item) => (
                    <article
                      key={item.title}
                      className="border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]"
                    >
                      <span className="inline-block border border-black bg-[#f5f5f5] px-2 py-0.5 font-mono text-[10px] font-black text-black">
                        {item.tag}
                      </span>
                      <h3
                        className="mt-2.5 text-base font-black leading-snug text-black md:text-lg"
                        style={{ fontFamily: "var(--font-doran)" }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="mt-2 border-r-4 border-[#c8ff00] pr-2.5 text-xs leading-6 text-neutral-700 md:text-sm"
                        style={{ fontFamily: "var(--font-doran)" }}
                      >
                        {item.outcome}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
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
