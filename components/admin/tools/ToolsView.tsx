import type { ComponentProps } from "react";
import Link from "next/link";
import { DefaultTemplate } from "@payloadcms/next/templates";
import type { AdminViewServerProps } from "payload";
import { tools } from "@/lib/tools/registry";

function Screen() {
  return (
    <div className="tools" dir="rtl">
      <header className="tools-head">
        <div>
          <p>PUZZLE TOOLS</p>
          <h1>ابزارها</h1>
        </div>
        <span>هر ابزار جداست و از همین‌جا باز می‌شود.</span>
      </header>
      <div className="tools-grid">
        {tools.map((tool) =>
          tool.enabled ? (
            <Link key={tool.slug} className="tools-card" href={tool.href}>
              <strong>{tool.title}</strong>
              <span>{tool.description}</span>
              <em>باز کردن</em>
            </Link>
          ) : (
            <article key={tool.slug} className="tools-card tools-card--soon">
              <strong>{tool.title}</strong>
              <span>{tool.description}</span>
              <em>به‌زودی</em>
            </article>
          ),
        )}
      </div>
    </div>
  );
}

export default function ToolsView({ initPageResult, params, searchParams }: AdminViewServerProps) {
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
    children: <Screen />,
  };
  return <DefaultTemplate {...(templateProps as ComponentProps<typeof DefaultTemplate>)} />;
}
