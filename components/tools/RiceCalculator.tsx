"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, Check, Copy, Plus, RotateCcw, Trash2 } from "lucide-react";
import { INITIAL_RICE_ROWS, type RiceFeatureRow } from "@/lib/templates-data";
import { useCopyFeedback } from "@/components/tools/useCopyFeedback";

function calcRiceScore(row: RiceFeatureRow) {
  const effort = Math.max(0.1, Number(row.effort) || 0.1);
  const reach = Math.max(0, Number(row.reach) || 0);
  const impact = Math.max(0, Number(row.impact) || 0);
  const confidence = Math.min(100, Math.max(0, Number(row.confidence) || 0)) / 100;
  return (reach * impact * confidence) / effort;
}

function formatScore(score: number) {
  return Math.round(score).toLocaleString("fa-IR");
}

const IMPACT_OPTIONS = [
  { value: 3, label: "۳ (اثر عظیم)" },
  { value: 2, label: "۲ (اثر بالا)" },
  { value: 1, label: "۱ (اثر متوسط)" },
  { value: 0.5, label: "۰.۵ (اثر کم)" },
  { value: 0.25, label: "۰.۲۵ (بسیار کم)" },
];

/**
 * Interactive RICE scoring table with automatic descending sorting, row management, and team summary copy.
 */
export default function RiceCalculator() {
  const [rows, setRows] = useState<RiceFeatureRow[]>(INITIAL_RICE_ROWS);
  const [autoSort, setAutoSort] = useState<boolean>(true);
  const { copied, copy } = useCopyFeedback("tool_rice");

  const rankedRows = useMemo(() => {
    const withScores = rows.map((row) => ({
      ...row,
      score: calcRiceScore(row),
    }));
    if (!autoSort) return withScores;
    return [...withScores].sort((a, b) => b.score - a.score);
  }, [rows, autoSort]);

  const topFeature = rankedRows[0];
  const totalEffort = rows.reduce((sum, row) => sum + Math.max(0, Number(row.effort) || 0), 0);

  function updateRow<K extends keyof RiceFeatureRow>(
    id: string,
    field: K,
    value: RiceFeatureRow[K],
  ) {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  }

  function addRow() {
    const nextIndex = rows.length + 1;
    setRows((prev) => [
      ...prev,
      {
        id: `rice-${Date.now()}-${nextIndex}`,
        name: `فیچر پیشنهادی جدید ${nextIndex.toLocaleString("fa-IR")}`,
        reach: 1000,
        impact: 1,
        confidence: 80,
        effort: 2,
      },
    ]);
  }

  function removeRow(id: string) {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((row) => row.id !== id)));
  }

  function resetRows() {
    setRows(INITIAL_RICE_ROWS);
    setAutoSort(true);
  }

  function handleCopyMeetingSummary() {
    const lines = rankedRows.map((row, idx) => {
      const rank = (idx + 1).toLocaleString("fa-IR");
      return `${rank}. ${row.name} | امتیاز RICE: ${formatScore(row.score)} (R:${row.reach} × I:${row.impact} × C:${row.confidence}٪ ÷ E:${row.effort})`;
    });
    const text = [
      "اولویت‌بندی جلسه تیم با ماتریس RICE:",
      ...lines,
      "",
      `مجموع تلاش برآوردی: ${totalEffort.toLocaleString("fa-IR")} نفر-هفته`,
      "خروجی از ابزار رایگان پازل (باشگاه مدیران محصول جوان): puzzleio.ir/tools/rice",
    ].join("\n");
    copy(text);
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* نوار ابزار و خلاصه بالا */}
      <div className="border-2 border-black bg-white p-4 shadow-[6px_6px_0px_#000] md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={addRow}
              className="inline-flex min-h-[44px] items-center gap-2 border-2 border-black bg-[#c8ff00] px-4 py-2 text-xs font-black text-black shadow-[3px_3px_0px_#000] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none md:text-sm"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>افزودن ردیف فیچر</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoSort((prev) => !prev)}
              className={`inline-flex min-h-[44px] items-center gap-2 border-2 border-black px-4 py-2 text-xs font-black transition-colors md:text-sm ${
                autoSort ? "bg-black text-white" : "bg-[#f5f5f5] text-black hover:bg-white"
              }`}
              style={{ fontFamily: "var(--font-doran)" }}
            >
              <ArrowDownUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>مرتب‌سازی خودکار: {autoSort ? "روشن" : "خاموش"}</span>
            </button>

            <button
              type="button"
              onClick={resetRows}
              className="inline-flex min-h-[44px] items-center gap-2 border-2 border-black bg-white px-3.5 py-2 text-xs font-bold text-black hover:bg-[#f5f5f5]"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>بازنشانی مثال‌ها</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyMeetingSummary}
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
                <span>خروجی جلسه کپی شد!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>کپی خروجی برای جلسه تیم</span>
              </>
            )}
          </button>
        </div>

        {/* آمار سریع */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-black/15 pt-4 sm:grid-cols-3">
          <div className="border border-black/20 bg-[#fafafa] px-4 py-3">
            <span className="font-mono text-[10px] font-bold uppercase text-neutral-500">
              TOP PRIORITY
            </span>
            <p
              className="mt-1 truncate text-sm font-black text-black"
              style={{ fontFamily: "var(--font-doran)" }}
              title={topFeature?.name}
            >
              {topFeature ? topFeature.name : "موردی نیست"}
            </p>
          </div>
          <div className="border border-black/20 bg-[#fafafa] px-4 py-3">
            <span className="font-mono text-[10px] font-bold uppercase text-neutral-500">
              ITEMS COUNT
            </span>
            <p className="mt-1 text-sm font-black text-black" style={{ fontFamily: "var(--font-doran)" }}>
              {rows.length.toLocaleString("fa-IR")} فیچر در مقایسه
            </p>
          </div>
          <div className="border border-black/20 bg-[#fafafa] px-4 py-3">
            <span className="font-mono text-[10px] font-bold uppercase text-neutral-500">
              TOTAL EFFORT
            </span>
            <p className="mt-1 text-sm font-black text-black" style={{ fontFamily: "var(--font-doran)" }}>
              {totalEffort.toLocaleString("fa-IR")} نفر-هفته
            </p>
          </div>
        </div>
      </div>

      {/* نمای موبایل (کارت‌های لمسی بدون اسکرول افقی) */}
      <div className="space-y-4 lg:hidden">
        {rankedRows.map((row, index) => (
          <article
            key={row.id}
            className="border-2 border-black bg-white p-4 shadow-[5px_5px_0px_#000]"
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-black/15 pb-3">
              <div className="flex items-center gap-2">
                <span className="border border-black bg-black px-2 py-0.5 font-mono text-xs font-black text-[#c8ff00]">
                  #{index + 1}
                </span>
                <span className="border border-black bg-[#c8ff00] px-2.5 py-0.5 font-mono text-xs font-black text-black">
                  RICE: {formatScore(row.score)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => removeRow(row.id)}
                disabled={rows.length <= 1}
                aria-label={`حذف ${row.name}`}
                className="inline-flex h-9 w-9 items-center justify-center border border-black bg-[#f5f5f5] text-black disabled:opacity-35"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-black" style={{ fontFamily: "var(--font-doran)" }}>
                  نام فیچر یا ابتکار
                </label>
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => updateRow(row.id, "name", e.target.value)}
                  className="w-full border-2 border-black bg-[#fafafa] px-3 py-2 text-sm font-bold text-black focus:bg-white focus:outline-none"
                  style={{ fontFamily: "var(--font-doran)" }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700" style={{ fontFamily: "var(--font-doran)" }}>
                    Reach (کاربر/فصل)
                  </label>
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    value={row.reach}
                    onChange={(e) => updateRow(row.id, "reach", Number(e.target.value) || 0)}
                    className="w-full border-2 border-black bg-[#fafafa] px-3 py-2 text-left font-mono text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700" style={{ fontFamily: "var(--font-doran)" }}>
                    Impact (اثر)
                  </label>
                  <select
                    value={row.impact}
                    onChange={(e) => updateRow(row.id, "impact", Number(e.target.value))}
                    className="w-full border-2 border-black bg-[#fafafa] px-2 py-2 text-xs font-bold"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {IMPACT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700" style={{ fontFamily: "var(--font-doran)" }}>
                    Confidence (%)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    step={5}
                    dir="ltr"
                    value={row.confidence}
                    onChange={(e) => updateRow(row.id, "confidence", Number(e.target.value) || 0)}
                    className="w-full border-2 border-black bg-[#fafafa] px-3 py-2 text-left font-mono text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700" style={{ fontFamily: "var(--font-doran)" }}>
                    Effort (نفر-هفته)
                  </label>
                  <input
                    type="number"
                    min={0.25}
                    step={0.5}
                    dir="ltr"
                    value={row.effort}
                    onChange={(e) => updateRow(row.id, "effort", Number(e.target.value) || 0.25)}
                    className="w-full border-2 border-black bg-[#fafafa] px-3 py-2 text-left font-mono text-sm font-bold"
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* نمای دسکتاپ (جدول نئوبروتال کامل) */}
      <div className="hidden overflow-x-auto border-2 border-black bg-white shadow-[6px_6px_0px_#000] lg:block">
        <table className="w-full border-collapse text-right">
          <thead>
            <tr className="border-b-2 border-black bg-black text-white">
              <th className="px-4 py-3.5 font-mono text-xs font-black uppercase">رتبه</th>
              <th className="px-4 py-3.5 text-sm font-black" style={{ fontFamily: "var(--font-doran)" }}>
                نام فیچر یا ابتکار
              </th>
              <th className="px-3 py-3.5 font-mono text-xs font-black">
                Reach
                <span className="block text-[10px] font-normal text-white/60">دسترسی</span>
              </th>
              <th className="px-3 py-3.5 font-mono text-xs font-black">
                Impact
                <span className="block text-[10px] font-normal text-white/60">اثر</span>
              </th>
              <th className="px-3 py-3.5 font-mono text-xs font-black">
                Confidence
                <span className="block text-[10px] font-normal text-white/60">اطمینان ٪</span>
              </th>
              <th className="px-3 py-3.5 font-mono text-xs font-black">
                Effort
                <span className="block text-[10px] font-normal text-white/60">نفر-هفته</span>
              </th>
              <th className="px-4 py-3.5 font-mono text-xs font-black text-[#c8ff00]">
                RICE SCORE
              </th>
              <th className="px-3 py-3.5 font-mono text-xs font-black">حذف</th>
            </tr>
          </thead>
          <tbody>
            {rankedRows.map((row, index) => (
              <tr
                key={row.id}
                className="border-b border-black/15 transition-colors hover:bg-[#fafafa] last:border-b-0"
              >
                <td className="px-4 py-3 font-mono text-sm font-black">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center border border-black ${
                      index === 0 ? "bg-[#c8ff00] text-black" : "bg-[#f5f5f5] text-black"
                    }`}
                  >
                    {index + 1}
                  </span>
                </td>
                <td className="min-w-[260px] px-4 py-3">
                  <input
                    type="text"
                    aria-label="نام فیچر"
                    value={row.name}
                    onChange={(e) => updateRow(row.id, "name", e.target.value)}
                    className="w-full border border-black/30 bg-white px-3 py-2 text-sm font-bold text-black focus:border-black focus:outline-none"
                    style={{ fontFamily: "var(--font-doran)" }}
                  />
                </td>
                <td className="w-28 px-3 py-3">
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    aria-label="Reach"
                    value={row.reach}
                    onChange={(e) => updateRow(row.id, "reach", Number(e.target.value) || 0)}
                    className="w-full border border-black/30 bg-white px-2.5 py-2 text-left font-mono text-sm font-bold focus:border-black focus:outline-none"
                  />
                </td>
                <td className="w-40 px-3 py-3">
                  <select
                    aria-label="Impact"
                    value={row.impact}
                    onChange={(e) => updateRow(row.id, "impact", Number(e.target.value))}
                    className="w-full border border-black/30 bg-white px-2 py-2 text-xs font-bold focus:border-black focus:outline-none"
                    style={{ fontFamily: "var(--font-doran)" }}
                  >
                    {IMPACT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="w-24 px-3 py-3">
                  <input
                    type="number"
                    min={10}
                    max={100}
                    step={5}
                    dir="ltr"
                    aria-label="Confidence"
                    value={row.confidence}
                    onChange={(e) => updateRow(row.id, "confidence", Number(e.target.value) || 0)}
                    className="w-full border border-black/30 bg-white px-2.5 py-2 text-left font-mono text-sm font-bold focus:border-black focus:outline-none"
                  />
                </td>
                <td className="w-24 px-3 py-3">
                  <input
                    type="number"
                    min={0.25}
                    step={0.5}
                    dir="ltr"
                    aria-label="Effort"
                    value={row.effort}
                    onChange={(e) => updateRow(row.id, "effort", Number(e.target.value) || 0.25)}
                    className="w-full border border-black/30 bg-white px-2.5 py-2 text-left font-mono text-sm font-bold focus:border-black focus:outline-none"
                  />
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block border-2 border-black bg-[#c8ff00] px-3 py-1 font-mono text-sm font-black text-black">
                    {formatScore(row.score)}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    disabled={rows.length <= 1}
                    aria-label={`حذف ${row.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center border border-black bg-[#f5f5f5] text-black transition-colors hover:bg-black hover:text-white disabled:opacity-35"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
