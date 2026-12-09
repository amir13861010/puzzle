"use client";

import { useState } from "react";
import Link from "next/link";
import { formatBytes } from "@/lib/tools/speed-test/analyze";
import type { SpeedLevel, SpeedProgress, SpeedReport } from "@/lib/tools/speed-test/types";
import { openPdf } from "./openPdf";

type Row = { path: string; title: string; state: "start" | "done"; ms?: number; level?: SpeedLevel };

function levelLabel(level: SpeedLevel) {
  if (level === "fast") return "سریع";
  if (level === "ok") return "متوسط";
  if (level === "slow") return "کند";
  return "ناموفق";
}

export default function SpeedTestPanel() {
  const [running, setRunning] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [report, setReport] = useState<SpeedReport | null>(null);
  const [error, setError] = useState("");

  async function start() {
    setRunning(true);
    setRows([]);
    setReport(null);
    setError("");
    try {
      const response = await fetch("/api/tools/speed-test", { method: "POST" });
      if (response.status === 401) {
        setError("برای اجرای تست باید داخل پنل ادمین باشی.");
        return;
      }
      if (!response.ok || !response.body) {
        setError("تست شروع نشد.");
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
          const event = JSON.parse(line) as SpeedProgress | { type: "done"; report: SpeedReport } | { type: "error"; message: string };
          if (event.type === "progress") {
            setRows((current) => {
              const next = current.filter((row) => row.path !== event.path);
              next.push({ path: event.path, title: event.title, state: event.state, ms: event.ms, level: event.level });
              return next;
            });
          } else if (event.type === "done") {
            setReport(event.report);
          } else if (event.type === "error") {
            setError(event.message);
          }
        }
      }
    } catch {
      setError("ارتباط تست قطع شد.");
    } finally {
      setRunning(false);
    }
  }

  function exportPdf() {
    if (!report) return;
    const opened = openPdf(
      "گزارش تست سرعت",
      [
        `نمره کلی: ${report.score.toLocaleString("fa-IR")} (${report.label})`,
        `سرعت میانگین: ${report.averageMs.toLocaleString("fa-IR")} میلی‌ثانیه`,
        `حجم میانگین: ${formatBytes(report.averageBytes)}`,
        ...report.findings,
      ],
      [
        {
          heading: "صفحه‌ها",
          columns: ["صفحه", "مسیر", "وضعیت", "زمان", "حجم", "دلیل"],
          rows: report.pages.map((page) => [page.title, page.path, levelLabel(page.level), `${page.ms.toLocaleString("fa-IR")} ms`, formatBytes(page.totalBytes), page.reason]),
        },
        {
          heading: "سکشن‌ها",
          columns: ["سکشن", "حجم", "توضیح"],
          rows: report.sections.map((section) => [section.label, formatBytes(section.assetBytes + section.htmlBytes), section.note]),
        },
      ],
    );
    if (!opened) setError("مرورگر پنجرهٔ خروجی را بست. اجازهٔ پاپ‌آپ را برای همین سایت باز کن و دوباره خروجی PDF را بزن.");
  }

  return (
    <div className="tools" dir="rtl">
      <header className="tools-head">
        <div>
          <p>SPEED TEST</p>
          <h1>تست سرعت</h1>
        </div>
        <Link href="/admin/tools">بازگشت به ابزارها</Link>
      </header>
      <section className="tools-panel">
        <p>این ابزار یک بار صفحه‌های اصلی، یک دوره، یک محصول و دو مقاله را از همین سایت باز می‌کند. زمان پاسخ، حجم، کش و سکشن‌های صفحه اول را جدا می‌کند.</p>
        <div className="tools-actions">
          <button className="tools-action" type="button" onClick={start} disabled={running}>
            {running ? "در حال آنالیز..." : "شروع تست"}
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
            <li key={row.path}>
              <span>{row.title}</span>
              <b>{row.state === "start" ? "در حال سنجش" : row.level ? `${levelLabel(row.level)} · ${row.ms?.toLocaleString("fa-IR")} ms` : "تمام"}</b>
            </li>
          ))}
        </ul>
      )}
      {report && (
        <>
          <section className="tools-stats">
            <article>
              <span>نمره کلی</span>
              <strong>{report.score.toLocaleString("fa-IR")}</strong>
              <small>{report.label}</small>
            </article>
            <article>
              <span>سرعت میانگین</span>
              <strong>{report.averageMs.toLocaleString("fa-IR")}</strong>
              <small>میلی‌ثانیه</small>
            </article>
            <article>
              <span>حجم میانگین</span>
              <strong>{formatBytes(report.averageBytes)}</strong>
              <small>HTML به‌اضافه فایل‌های سنجیده‌شده</small>
            </article>
            <article>
              <span>صفحه‌های کند</span>
              <strong>{report.slowPages.length.toLocaleString("fa-IR")}</strong>
              <small>از {report.pages.length.toLocaleString("fa-IR")} صفحه</small>
            </article>
          </section>
          <section className="tools-split">
            <article>
              <h2>نتیجه</h2>
              <ul className="tools-findings">
                {report.findings.map((finding) => (
                  <li key={finding}>{finding}</li>
                ))}
              </ul>
            </article>
            <article>
              <h2>سکشن‌هایی که صفحه را سنگین می‌کنند</h2>
              {report.sections.length === 0 ? (
                <p>در این اجرا سکشنی برای مقایسه پیدا نشد.</p>
              ) : (
                <ul className="tools-sections">
                  {report.sections.map((section) => (
                    <li key={section.id}>
                      <div>
                        <strong>{section.label}</strong>
                        <span>{section.note}</span>
                      </div>
                      <b>{formatBytes(section.assetBytes + section.htmlBytes)}</b>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
          <section className="tools-panel">
            <h2>همه صفحه‌ها</h2>
            <ul className="tools-pages">
              {report.pages.map((page) => (
                <li key={page.path} className={`tools-level tools-level--${page.level}`}>
                  <div>
                    <strong>{page.title}</strong>
                    <code>{page.path}</code>
                    <span>{page.reason}</span>
                  </div>
                  <div>
                    <b>{levelLabel(page.level)}</b>
                    <span>{page.ms.toLocaleString("fa-IR")} ms</span>
                    <span>{formatBytes(page.totalBytes)}</span>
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
