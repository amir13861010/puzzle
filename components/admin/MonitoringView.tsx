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

function formatValue(value: number | null, unit = "ms") {
  if (value == null) return "—";
  if (unit === "") return value.toLocaleString("fa-IR", { maximumFractionDigits: 3 });
  return `${Math.round(value).toLocaleString("fa-IR")} ms`;
}

function vitalStatus(avg: number | null, good: number, poor: number) {
  if (avg == null) return "بدون نمونه";
  if (avg <= good) return "خوب";
  if (avg >= poor) return "ضعیف";
  return "قابل بهبود";
}

function meterWidth(avg: number | null, poor: number) {
  if (avg == null || poor <= 0) return 0;
  return Math.max(6, Math.min(100, Math.round((avg / (poor * 1.25)) * 100)));
}

function Screen({ report }: { report: MonitoringReport }) {
  const maxHour = Math.max(1, ...report.load.hours.map((hour) => hour.count));
  const visitDelta = report.speed.previousRequests
    ? Math.round(((report.speed.requests - report.speed.previousRequests) / report.speed.previousRequests) * 100)
    : null;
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
          <small>{visitDelta == null ? "مقایسه با دیروز هنوز نیست" : `${visitDelta.toLocaleString("fa-IR")}% نسبت به ۲۴ ساعت قبل`}</small>
        </article>
        <article>
          <span>میانگین ساخت سرور</span>
          <strong>{formatValue(report.speed.serverAvg)}</strong>
          <small>صدک ۹۵ {formatValue(report.speed.serverP95)}</small>
        </article>
        <article>
          <span>کوئری دیتابیس</span>
          <strong>{report.database.count.toLocaleString("fa-IR")}</strong>
          <small>{report.database.slowShare == null ? "نمونه کندی نیست" : `${report.database.slowShare.toLocaleString("fa-IR")}% کندتر از ۱۰۰ms`}</small>
        </article>
      </section>

      {report.error && <p className="monitor-note">{report.error}</p>}

      <section className="monitor-panel">
        <h2>سرعت تجربه کاربر</h2>
        <p className="monitor-note">عدد اصلی میانگین است و صدک ۷۵ نشان می‌دهد تجربه کندترِ یک‌چهارم بازدیدها چقدر طول کشیده. رنگ از آستانه خوب و ضعیف گوگل می‌آید.</p>
        <ul className="monitor-vitals">
          {report.speed.vitals.map((vital) => (
            <li key={vital.metric} className={vitalTone(vital.p75 ?? vital.avg, vital.good, vital.poor)}>
              <div className="monitor-vital__top">
                <span className="monitor-vital__name">{vital.label}</span>
                <em className="monitor-vital__status">{vitalStatus(vital.p75 ?? vital.avg, vital.good, vital.poor)}</em>
              </div>
              <b>{formatValue(vital.p75 ?? vital.avg, vital.unit)}</b>
              <small>{vital.hint}</small>
              <small>
                میانگین {formatValue(vital.avg, vital.unit)} · {vital.count.toLocaleString("fa-IR")} نمونه · {vital.goodCount.toLocaleString("fa-IR")} خوب
              </small>
              <div className="monitor-meter" aria-hidden="true">
                <i style={{ width: `${meterWidth(vital.p75 ?? vital.avg, vital.poor)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="monitor-grid">
        <article>
          <h2>فرصت‌های بهبود</h2>
          {report.content.actions.length === 0 ? (
            <p className="monitor-note">مورد فوری برای محتوا پیدا نشد.</p>
          ) : (
            <ul className="monitor-actions">
              {report.content.actions.map((action) => (
                <li key={action.title}>
                  <a href={action.href}>
                    <strong>{action.title}</strong>
                    <span>{action.detail}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article>
          <h2>سلامت محتوا</h2>
          <div className="monitor-counts">
            <span>{report.content.publishedWeek.toLocaleString("fa-IR")} مقاله در ۷ روز</span>
            <span>{report.content.stalePosts.toLocaleString("fa-IR")} مقاله کهنه</span>
            <span>{report.content.mediaTotal.toLocaleString("fa-IR")} فایل رسانه</span>
            <span>{report.content.approvedComments.toLocaleString("fa-IR")} نظر تاییدشده</span>
            <span>{report.seo.counts.drafts.toLocaleString("fa-IR")} پیش‌نویس</span>
            <span>میانگین حجم {report.content.avgMediaKb == null ? "—" : `${report.content.avgMediaKb.toLocaleString("fa-IR")} KB`}</span>
          </div>
          <p className="monitor-note">
            آخرین انتشار: {report.content.lastPublished ? new Date(report.content.lastPublished).toLocaleDateString("fa-IR", { timeZone: "Asia/Tehran" }) : "ثبت نشده"}
          </p>
        </article>

        <article>
          <h2>سئو</h2>
          <div className="monitor-counts">
            <span>{report.seo.counts.publishedPosts.toLocaleString("fa-IR")} مقاله منتشرشده</span>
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
          <h2>مخاطب و مسیرها</h2>
          <h3>دستگاه</h3>
          {report.speed.devices.length === 0 ? <p className="monitor-note">بعد از بازدیدهای جدید، سهم موبایل و دسکتاپ اینجا جدا می‌شود.</p> : (
            <ul className="monitor-list">
              {report.speed.devices.map((item) => (
                <li key={item.label}><span>{item.label}</span><b>{item.count.toLocaleString("fa-IR")}</b></li>
              ))}
            </ul>
          )}
          <h3>کیفیت شبکه</h3>
          {report.speed.networks.length === 0 ? <p className="monitor-note">نوع اتصال مرورگر همراه نمونه سرعت ذخیره می‌شود.</p> : (
            <ul className="monitor-list">
              {report.speed.networks.map((item) => (
                <li key={item.label}><span>{item.label}</span><b>{item.count.toLocaleString("fa-IR")}</b></li>
              ))}
            </ul>
          )}
          <h3>کندترین LCP صفحه‌ها</h3>
          {report.speed.pathVitals.length === 0 ? <p className="monitor-note">صدک LCP هر مسیر بعد از جمع شدن نمونه دیده می‌شود.</p> : (
            <ul className="monitor-list">
              {report.speed.pathVitals.map((item) => (
                <li key={item.path}>
                  <code>{item.path}</code>
                  <span>{formatValue(item.p75)} · {item.count.toLocaleString("fa-IR")}</span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article>
          <h2>دیتابیس</h2>
          <div className="monitor-counts">
            <span>میانگین {formatValue(report.database.avg)}</span>
            <span>صدک ۹۵ {formatValue(report.database.p95)}</span>
            <span>سریع {report.database.bands.fast.toLocaleString("fa-IR")}</span>
            <span>متوسط {report.database.bands.medium.toLocaleString("fa-IR")}</span>
            <span>کند {report.database.bands.slow.toLocaleString("fa-IR")}</span>
          </div>
          <h3>کندترین کوئری‌ها</h3>
          {report.database.slowest.length === 0 ? (
            <p className="monitor-note">هر کوئری Postgres از همین فرآیند اندازه‌گیری و ذخیره می‌شود.</p>
          ) : (
            <ul className="monitor-list">
              {report.database.slowest.map((duration, index) => (
                <li key={`${duration}-${index}`}>
                  <span>کوئری {index + 1}</span>
                  <b>{formatValue(duration)}</b>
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
          <h3>کندترین مسیرهای سرور</h3>
          {report.speed.slowest.length === 0 ? (
            <p className="monitor-note">بعد از اولین بازدیدهای زنده، زمان ساخت صفحه‌ها اینجا دیده می‌شود.</p>
          ) : (
            <ul className="monitor-list">
              {report.speed.slowest.map((item) => (
                <li key={item.path}>
                  <code>{item.path}</code>
                  <span>{formatValue(item.avg)} · {item.count.toLocaleString("fa-IR")} بار</span>
                </li>
              ))}
            </ul>
          )}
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
      content: { mediaTotal: 0, missingAlt: 0, heavyMedia: 0, avgMediaKb: null, approvedComments: 0, publishedWeek: 0, stalePosts: 0, lastPublished: null, gaps: { postsNoCover: 0, postsNoExcerpt: 0, productsNoImage: 0, coursesNoImage: 0, productsThin: 0 }, actions: [] },
      speed: { requests: 0, previousRequests: 0, serverAvg: null, serverP95: null, slowest: [], vitals: [], pathVitals: [], devices: [], networks: [] },
      database: { count: 0, avg: null, p95: null, total: 0, slowShare: null, bands: { fast: 0, medium: 0, slow: 0 }, slowest: [] },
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
