"use client";

import { useState } from "react";
import Link from "next/link";
import { formatBytes } from "@/lib/tools/speed-test/analyze";
import type { MediaFileResult, MediaOptimizeProgress, MediaOptimizeReport } from "@/lib/tools/media-optimizer/types";
import { openPdf } from "./openPdf";

const STATUS_LABEL = {
  optimized: "کم شد",
  unchanged: "بدون تغییر",
  skipped: "رد شد",
  failed: "ناموفق",
  already: "قبلاً انجام شده",
};

export default function MediaToolPanel() {
  const [running, setRunning] = useState(false);
  const [rows, setRows] = useState<{ label: string; state: "start" | "done"; saved?: number; status?: MediaFileResult["status"] }[]>([]);
  const [report, setReport] = useState<MediaOptimizeReport | null>(null);
  const [error, setError] = useState("");

  async function start() {
    setRunning(true);
    setRows([]);
    setReport(null);
    setError("");
    try {
      const response = await fetch("/api/tools/media-optimize", { method: "POST" });
      if (response.status === 401) {
        setError("برای اجرای ابزار باید داخل پنل ادمین باشی.");
        return;
      }
      if (!response.ok || !response.body) {
        setError("بررسی شروع نشد.");
        return;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as MediaOptimizeProgress | { type: "done"; report: MediaOptimizeReport } | { type: "error"; message: string };
          if (event.type === "progress") {
            setRows((current) => {
              const next = current.filter((row) => row.label !== event.label);
              next.push({ label: event.label, state: event.state, saved: event.saved, status: event.status });
              return next;
            });
          } else if (event.type === "done") setReport(event.report);
          else if (event.type === "error") setError(event.message);
        }
      }
    } catch {
      setError("ارتباط بررسی قطع شد. فایل‌هایی که تا اینجا ثبت شده‌اند دفعهٔ بعد دوباره پردازش نمی‌شوند.");
    } finally {
      setRunning(false);
    }
  }

  function exportPdf() {
    if (!report) return;
    const changed = report.items.filter((item) => item.status !== "already");
    const opened = openPdf(
      "گزارش مدیریت تصاویر",
      [
        `فایل بررسی‌شده: ${report.examined.toLocaleString("fa-IR")}`,
        `کم‌شده در این اجرا: ${formatBytes(report.savedNow)}`,
        `مجموع حجم کم‌شده تا امروز: ${formatBytes(report.savedTotal)}`,
        `قبلاً انجام‌شده: ${report.already.toLocaleString("fa-IR")}`,
      ],
      [
        {
          heading: "نتیجهٔ این اجرا",
          columns: ["فایل", "وضعیت", "قبل", "بعد", "کاهش", "توضیح"],
          rows: changed.map((item) => [item.label, STATUS_LABEL[item.status], formatBytes(item.before), formatBytes(item.after), formatBytes(item.saved), item.note]),
        },
      ],
    );
    if (!opened) setError("مرورگر پنجرهٔ خروجی را بست. اجازهٔ پاپ‌آپ را برای همین سایت باز کن و دوباره خروجی PDF را بزن.");
  }

  return (
    <div className="tools" dir="rtl">
      <header className="tools-head">
        <div>
          <p>MEDIA</p>
          <h1>مدیریت تصاویر و فایل‌ها</h1>
        </div>
        <Link href="/admin/tools">بازگشت به ابزارها</Link>
      </header>
      <section className="tools-panel">
        <p>بررسی کامل، تصویرهای آپلودشده را بدون افت پیکسل کوچک می‌کند. JPEG فقط از اطلاعات اضافی خالی می‌شود و خود عکس دست نمی‌خورد. فایلی که یک بار ثبت شده، در اجرای بعدی دوباره پردازش نمی‌شود.</p>
        <div className="tools-actions">
          <button className="tools-action" type="button" onClick={start} disabled={running}>
            {running ? "در حال بررسی..." : "بررسی کامل"}
          </button>
          <button className="tools-action tools-action--ghost" type="button" onClick={exportPdf} disabled={!report}>
            خروجی PDF
          </button>
        </div>
      </section>
      {error && <p className="tools-error">{error}</p>}
      {rows.length > 0 && (
        <ul className="tools-live">
          {rows.map((row) => (
            <li key={row.label}>
              <span>{row.label}</span>
              <b>{row.state === "start" ? "در حال بررسی" : row.status ? `${STATUS_LABEL[row.status]}${row.saved ? ` · ${formatBytes(row.saved)}` : ""}` : "تمام"}</b>
            </li>
          ))}
        </ul>
      )}
      {report && (
        <>
          <section className="tools-stats">
            <article>
              <span>کاهش این اجرا</span>
              <strong>{formatBytes(report.savedNow)}</strong>
              <small>{report.optimized.toLocaleString("fa-IR")} فایل کوچک شد</small>
            </article>
            <article>
              <span>کاهش کل</span>
              <strong>{formatBytes(report.savedTotal)}</strong>
              <small>جمع همهٔ اجراهای قبلی و این اجرا</small>
            </article>
            <article>
              <span>قبلاً انجام شده</span>
              <strong>{report.already.toLocaleString("fa-IR")}</strong>
              <small>دوباره دست زده نشد</small>
            </article>
            <article>
              <span>بدون تغییر یا ناموفق</span>
              <strong>{(report.unchanged + report.skipped + report.failed).toLocaleString("fa-IR")}</strong>
              <small>{report.failed.toLocaleString("fa-IR")} ناموفق</small>
            </article>
          </section>
          <section className="tools-panel">
            <h2>جزئیات هر فایل</h2>
            <ul className="tools-pages">
              {report.items.map((item) => (
                <li key={item.id} className={item.status === "optimized" ? "tools-level tools-level--fast" : item.status === "failed" ? "tools-level tools-level--slow" : "tools-level tools-level--ok"}>
                  <div>
                    <strong>{item.label}</strong>
                    <span>{item.note}</span>
                  </div>
                  <div>
                    <b>{STATUS_LABEL[item.status]}</b>
                    <span>{formatBytes(item.before)} → {formatBytes(item.after)}</span>
                    <span>{item.saved > 0 ? `${formatBytes(item.saved)} کمتر` : "کاهشی نبود"}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
