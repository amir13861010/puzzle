"use client";

import { upload } from "@vercel/blob/client";
import { useConfig, useDocumentInfo } from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";
import { useRef, useState } from "react";
import { prepareUploadImage } from "@/lib/uploads/prepare-upload-image";

export default function ReplaceMediaButton() {
  const { id, collectionSlug } = useDocumentInfo();
  const { config: { routes: { api: apiRoute }, serverURL } } = useConfig();
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (collectionSlug !== "media" || !id) return null;

  async function replace(file: File) {
    setBusy(true);
    setMessage("در حال جایگزینی...");
    try {
      const prepared = await prepareUploadImage(file);
      if (prepared.size < 32) throw new Error("فایل تصویر خالی است و جایگزین نشد.");
      const dot = prepared.name.lastIndexOf(".");
      const renamed = new File(
        [prepared],
        `${prepared.name.slice(0, dot)}-${Date.now().toString(36)}${prepared.name.slice(dot)}`,
        { type: prepared.type, lastModified: prepared.lastModified },
      );
      const endpoint = formatAdminURL({
        apiRoute,
        path: "/vercel-blob-client-upload-route",
        serverURL,
      });
      const issued = await fetch(`${endpoint}?issue-client-upload=1`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collectionSlug: "media",
          filename: renamed.name,
          mimeType: renamed.type,
        }),
      });
      if (!issued.ok) throw new Error("آماده‌سازی فایل جدید انجام نشد.");
      const { clientUploadContext, filename, pathname } = await issued.json();
      if (!pathname || !clientUploadContext?.signedReceipt) throw new Error("مسیر ذخیرهٔ فایل جدید مشخص نشد.");

      await upload(pathname, renamed, {
        access: "public",
        multipart: renamed.size > 1_500_000,
        contentType: renamed.type,
        handleUploadUrl: endpoint,
        clientPayload: JSON.stringify({
          collectionSlug: "media",
          mimeType: renamed.type,
          signedReceipt: clientUploadContext.signedReceipt,
        }),
      });

      const current = await fetch(`${apiRoute}/media/${id}?depth=0`, { credentials: "include" });
      const doc = current.ok ? await current.json() : {};
      const body = new FormData();
      body.append("_payload", JSON.stringify({ alt: typeof doc.alt === "string" ? doc.alt : "" }));
      body.append("file", JSON.stringify({
        filename: filename || renamed.name,
        mimeType: renamed.type,
        size: renamed.size,
        clientUploadContext,
      }));
      const saved = await fetch(`${apiRoute}/media/${id}`, {
        method: "PATCH",
        credentials: "include",
        body,
      });
      if (!saved.ok) {
        const detail = await saved.json().catch(() => null);
        throw new Error(detail?.errors?.[0]?.message || "ذخیرهٔ عکس جدید روی همین رسانه انجام نشد.");
      }
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "جایگزینی انجام نشد.");
      setBusy(false);
    }
  }

  return (
    <div className="media-replace">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void replace(file);
        }}
      />
      <button type="button" disabled={busy} onClick={() => inputRef.current?.click()}>
        {busy ? "در حال جایگزینی..." : "جایگزینی عکس"}
      </button>
      <p>{message || "عکس جدید جای همین رسانه می‌نشیند. مقاله‌ها و صفحه‌هایی که به این تصویر وصل‌اند همان را نشان می‌دهند."}</p>
    </div>
  );
}
