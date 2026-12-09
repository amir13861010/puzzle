import type { ComponentProps } from "react";
import { DefaultTemplate } from "@payloadcms/next/templates";
import type { AdminViewServerProps } from "payload";
import { loadSecurityFeed } from "@/lib/security/schema";

const LABELS: Record<string, string> = {
  sql: "تزریق SQL",
  xss: "اسکریپت در صفحه",
  file: "فایل و مسیر",
  command: "دستور سیستم",
  ssrf: "درخواست داخلی",
  scan: "شناسایی مخرب",
  flood: "ترافیک غیرعادی",
  unknown: "نامشخص",
};

function Screen({ day, categories, events, error }: { day: number; categories: { category: string; count: number }[]; events: { id: number; ip: string; method: string; path: string; category: string; rule: string; score: number; created_at: string }[]; error?: string }) {
  return (
    <div className="tools" dir="rtl">
      <header className="tools-head">
        <div>
          <p>SHIELD</p>
          <h1>سپر امنیتی</h1>
        </div>
        <span className="tools-live-pill">روشن، روی هر درخواست</span>
      </header>
      <section className="tools-panel">
        <p>این ابزار دکمهٔ شروع ندارد. هر درخواست سایت قبل از رسیدن به صفحه و دیتابیس سنجیده می‌شود. اگر ترکیب نشانه‌ها شبیه تزریق SQL، فایل مخرب، مسیر غیرمجاز یا ابزار شناسایی باشد، همان لحظه قطع می‌شود.</p>
      </section>
      {error && <p className="tools-error">{error}</p>}
      <section className="tools-stats">
        <article>
          <span>مسدود در ۲۴ ساعت</span>
          <strong>{day.toLocaleString("fa-IR")}</strong>
          <small>روی همین سرور</small>
        </article>
        {categories.slice(0, 3).map((item) => (
          <article key={item.category}>
            <span>{LABELS[item.category] || item.category}</span>
            <strong>{item.count.toLocaleString("fa-IR")}</strong>
            <small>مورد</small>
          </article>
        ))}
        {categories.length === 0 && (
          <article>
            <span>وضعیت</span>
            <strong>آرام</strong>
            <small>مورد خطرناکی ثبت نشده</small>
          </article>
        )}
      </section>
      <section className="tools-panel">
        <h2>آخرین درخواست‌های مسدود</h2>
        {events.length === 0 ? (
          <p>هنوز درخواستی مسدود نشده است.</p>
        ) : (
          <ul className="tools-pages">
            {events.map((event) => (
              <li key={event.id} className="tools-level tools-level--slow">
                <div>
                  <strong>{LABELS[event.category] || event.category}</strong>
                  <code>{event.method} {event.path}</code>
                  <span>{event.rule} · {event.ip}</span>
                </div>
                <div>
                  <b>{event.score.toLocaleString("fa-IR")}</b>
                  <span>{new Date(event.created_at).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" })}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default async function ShieldView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const feed = await loadSecurityFeed(initPageResult.req.payload).catch((error: unknown) => ({
    day: 0,
    categories: [],
    events: [],
    error: error instanceof Error ? error.message : "گزارش سپر خوانده نشد.",
  }));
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
    children: <Screen day={feed.day} categories={feed.categories} events={feed.events} error={"error" in feed ? feed.error : undefined} />,
  };
  return <DefaultTemplate {...(templateProps as ComponentProps<typeof DefaultTemplate>)} />;
}
