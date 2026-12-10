"use client";

import { upload } from "@vercel/blob/client";
import { useConfig, useDocumentInfo } from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";
import { useRef, useState } from "react";

const MAX_EDGE = 1920;

async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml" || file.size < 350_000) {
    return file;
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return file;
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.8));
  if (!blob || blob.size < 2048 || blob.size >= file.size * 0.92) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp", lastModified: Date.now() });
}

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
      const prepared = await compressImage(file);
      if (prepared.size < 32) throw new Error("فایل تصویر خالی است و جایگزین نشد.");
      const dot = prepared.name.lastIndexOf(".");
      const base = (dot > 0 ? prepared.name.slice(0, dot) : prepared.name).replace(/[()]+/g, "") || "image";
      const ext = dot > 0 ? prepared.name.slice(dot) : ".webp";
      const renamed = new File([prepared], `${base}-${Date.now().toString(36)}${ext}`, {
        type: prepared.type,
        lastModified: prepared.lastModified,
      });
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
