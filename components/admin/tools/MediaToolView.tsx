import type { ComponentProps } from "react";
import { DefaultTemplate } from "@payloadcms/next/templates";
import type { AdminViewServerProps } from "payload";
import MediaToolPanel from "./MediaToolPanel";

export default function MediaToolView({ initPageResult, params, searchParams }: AdminViewServerProps) {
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
    children: <MediaToolPanel />,
  };
  return <DefaultTemplate {...(templateProps as ComponentProps<typeof DefaultTemplate>)} />;
}
