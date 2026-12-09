import type { ComponentProps } from "react";
import { DefaultTemplate } from "@payloadcms/next/templates";
import type { AdminViewServerProps } from "payload";
import { loadMonitoringReport, type MonitoringReport, type SeoIssue } from "@/lib/monitoring/report";

function tone(level: SeoIssue["level"]) {
  if (level === "bad") return "monitor-bad";
  if (level === "warn") return "monitor-warn";
  return "monitor-ok";
}

function vitalTone(avg: number | null, good: number, poor: number) {
  if (avg == null) return "";
  if (avg <= good) return "monitor-ok";
  if (avg >= poor) return "monitor-bad";
  return "monitor-warn";
}

function formatMs(value: number | null, unit = "ms") {
  if (value == null) return "—";
  if (unit === "") return value.toLocaleString("fa-IR");
  return `${Math.round(value).toLocaleString("fa-IR")} ms`;
}

function Screen({ report }: { report: MonitoringReport }) {
  const maxHour = Math.max(1, ...report.load.hours.map((hour) => hour.count));
  return (
    <div className="monitor" dir="rtl">
      <header className="monitor-head">
        <div>
          <p>PUZZLE MONITOR</p>
          <h1>مانیتورینگ سایت</h1>
        </div>
        <span>۲۴ ساعت اخیر · {new Date(report.generatedAt).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" })}</span>
      </header>

      <section className="monitor-stats">
        <article>
          <span>امتیاز سئو</span>
          <strong>{report.seo.score.toLocaleString("fa-IR")}</strong>
        </article>
        <article>
          <span>بازدید ثبت‌شده</span>
          <strong>{report.speed.requests.toLocaleString("fa-IR")}</strong>
        </article>
        <article>
          <span>میانگین ساخت سرور</span>
          <strong>{formatMs(report.speed.serverAvg)}</strong>
        </article>
        <article>
          <span>کوئری دیتابیس</span>
          <strong>{report.database.count.toLocaleString("fa-IR")}</strong>
        </article>
      </section>

      {report.error && <p className="monitor-note">{report.error}</p>}

      <section className="monitor-grid">
        <article>
          <h2>سئو</h2>
          <div className="monitor-counts">
            <span>{report.seo.counts.publishedPosts.toLocaleString("fa-IR")} مقاله منتشرشده</span>
            <span>{report.seo.counts.drafts.toLocaleString("fa-IR")} پیش‌نویس</span>
            <span>{report.seo.counts.products.toLocaleString("fa-IR")} محصول</span>
            <span>{report.seo.counts.courses.toLocaleString("fa-IR")} دوره</span>
            <span>{report.seo.counts.pendingComments.toLocaleString("fa-IR")} نظر منتظر</span>
          </div>
          <ul className="monitor-issues">
            {report.seo.issues.map((issue) => (
              <li key={issue.message} className={tone(issue.level)}>
                {issue.href ? <a href={issue.href}>{issue.message}</a> : issue.message}
              </li>
            ))}
          </ul>
        </article>

        <article>
          <h2>سرعت تجربه کاربر</h2>
          <p className="monitor-note">این عددها از مرورگر بازدیدکننده‌ها می‌آید، نه از یک تست ساختگی.</p>
          <ul className="monitor-vitals">
            {report.speed.vitals.map((vital) => (
              <li key={vital.metric} className={vitalTone(vital.avg, vital.good, vital.poor)}>
                <b>{vital.label}</b>
                <span>{vital.avg == null ? "هنوز نمونه‌ای نیست" : formatMs(vital.avg, vital.unit)}</span>
                <small>{vital.count.toLocaleString("fa-IR")} نمونه</small>
              </li>
            ))}
          </ul>
          <h3>کندترین مسیرهای سرور</h3>
          {report.speed.slowest.length === 0 ? (
            <p className="monitor-note">بعد از اولین بازدیدهای زنده، زمان ساخت صفحه‌ها اینجا دیده می‌شود.</p>
          ) : (
            <ul className="monitor-list">
              {report.speed.slowest.map((item) => (
                <li key={item.path}>
                  <code>{item.path}</code>
                  <span>{formatMs(item.avg)} · {item.count.toLocaleString("fa-IR")} بار</span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article>
          <h2>دیتابیس</h2>
          <div className="monitor-counts">
            <span>میانگین {formatMs(report.database.avg)}</span>
            <span>صدک ۹۵ {formatMs(report.database.p95)}</span>
            <span>مجموع {formatMs(report.database.total)}</span>
          </div>
          <h3>کندترین کوئری‌ها</h3>
          {report.database.slowest.length === 0 ? (
            <p className="monitor-note">هر کوئری Postgres از همین فرآیند اندازه‌گیری و ذخیره می‌شود.</p>
          ) : (
            <ul className="monitor-list">
              {report.database.slowest.map((duration, index) => (
                <li key={`${duration}-${index}`}>
                  <span>کوئری {index + 1}</span>
                  <b>{formatMs(duration)}</b>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article>
          <h2>بار سایت</h2>
          <div className="monitor-bars" aria-label="بازدید ۱۲ ساعت اخیر">
            {report.load.hours.map((hour) => (
              <div key={hour.label}>
                <i style={{ height: `${Math.max(4, (hour.count / maxHour) * 100)}%` }} />
                <span>{hour.label}</span>
              </div>
            ))}
          </div>
          <h3>مسیرهای پرتکرار</h3>
          <ul className="monitor-list">
            {report.load.topPaths.length === 0 && <li>هنوز بازدیدی ثبت نشده.</li>}
            {report.load.topPaths.map((item) => (
              <li key={item.path}>
                <code>{item.path}</code>
                <b>{item.count.toLocaleString("fa-IR")}</b>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}

export default async function MonitoringView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const report = await loadMonitoringReport(initPageResult.req.payload).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "گزارش ساخته نشد.";
    return {
      generatedAt: new Date().toISOString(),
      error: message,
      seo: { score: 0, issues: [{ level: "bad" as const, message }], counts: { publishedPosts: 0, drafts: 0, products: 0, courses: 0, pendingComments: 0 } },
      speed: { requests: 0, serverAvg: null, serverP95: null, slowest: [], vitals: [] },
      database: { count: 0, avg: null, p95: null, total: 0, slowest: [] },
      load: { hours: [], topPaths: [] },
    };
  });

  const templateProps = {
    i18n: initPageResult.req.i18n,
    locale: initPageResult.locale,
    params,
    payload: initPageResult.req.payload,
    permissions: initPageResult.permissions,
    req: initPageResult.req,
    searchParams,
    user: initPageResult.req.user,
    visibleEntities: initPageResult.visibleEntities,
    children: <Screen report={report} />,
  };

  return <DefaultTemplate {...(templateProps as ComponentProps<typeof DefaultTemplate>)} />;
}
