"use client";

import { upload } from "@vercel/blob/client";
import { useConfig, useUploadHandlers } from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";
import { useEffect, useState, type ReactNode } from "react";

type ProviderProps = {
  children: ReactNode;
  collectionSlug: string;
  enabled?: boolean;
  prefix?: string;
  serverHandlerPath: `/${string}`;
};

type UploadStatus = {
  filename: string;
  percentage: number;
  state: "preparing" | "uploading" | "complete" | "error";
  message?: string;
};

const MAX_EDGE = 1920;

async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  if (file.type === "image/gif" || file.type === "image/svg+xml") return file;
  if (file.size < 350_000) return file;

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

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/webp", 0.8);
  });
  // A 0-byte or tiny blob is a failed encode. Saving it stores an empty WebP
  // that browsers report as "contains errors".
  if (!blob || blob.size < 2048 || blob.size >= file.size * 0.92) return file;

  const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
  return new File([blob], name, { type: "image/webp", lastModified: Date.now() });
}

export default function MediaUploadProgressProvider({
  children,
  collectionSlug,
  enabled,
  prefix,
  serverHandlerPath,
}: ProviderProps) {
  const { setUploadHandler } = useUploadHandlers();
  const {
    config: {
      routes: { api: apiRoute },
      serverURL,
    },
  } = useConfig();
  const [status, setStatus] = useState<UploadStatus | null>(null);

  useEffect(() => {
    if (!enabled || collectionSlug !== "media") return;

    // Register after the storage plugin's provider so this handler can report
    // byte-level progress from Vercel Blob.
    const registration = window.setTimeout(() => {
      setUploadHandler({
        collectionSlug: "media",
        handler: async ({ docPrefix, file, updateFilename }) => {
          setStatus({ filename: file.name, percentage: 0, state: "preparing" });
          const prepared = await compressImage(file);
          if (prepared.size < 32) {
            throw new Error("فایل تصویر خالی است و ذخیره نشد.");
          }
          const safeName = prepared.name.replace(/[()]+/g, "");
          const uploadFile = safeName === prepared.name ? prepared : new File([prepared], safeName, { type: prepared.type, lastModified: prepared.lastModified });
          setStatus({ filename: uploadFile.name, percentage: 0, state: "uploading" });
          try {
            const endpoint = formatAdminURL({
              apiRoute,
              path: serverHandlerPath,
              serverURL,
            });
            const issueResponse = await fetch(`${endpoint}?issue-client-upload=1`, {
              body: JSON.stringify({
                collectionSlug,
                docPrefix,
                filename: uploadFile.name,
                mimeType: uploadFile.type,
              }),
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              method: "POST",
            });

            if (!issueResponse.ok) {
              throw new Error("آماده‌سازی آپلود انجام نشد. دوباره تلاش کنید.");
            }

            const { clientUploadContext, filename, pathname } =
              await issueResponse.json();
            updateFilename(filename);

            await upload(pathname, uploadFile, {
              access: "public",
              multipart: uploadFile.size > 1_500_000,
              clientPayload: JSON.stringify({
                collectionSlug,
                mimeType: uploadFile.type,
                signedReceipt: clientUploadContext.signedReceipt,
              }),
              contentType: uploadFile.type,
              handleUploadUrl: endpoint,
              onUploadProgress: ({ percentage }) => {
                setStatus({
                  filename: uploadFile.name,
                  percentage: Math.round(percentage),
                  state: "uploading",
                });
              },
            });

            setStatus({ filename: uploadFile.name, percentage: 100, state: "complete" });
            window.setTimeout(() => setStatus(null), 1800);
            return {
              prefix: clientUploadContext.prefix ?? prefix,
              signedReceipt: clientUploadContext.signedReceipt,
            };
          } catch (error) {
            setStatus({
              filename: uploadFile.name,
              percentage: 0,
              state: "error",
              message:
                error instanceof Error
                  ? error.message
                  : "آپلود انجام نشد. اتصال را بررسی و دوباره تلاش کنید.",
            });
            throw error;
          }
        },
      });
    }, 0);

    return () => window.clearTimeout(registration);
  }, [
    apiRoute,
    collectionSlug,
    enabled,
    prefix,
    serverHandlerPath,
    serverURL,
    setUploadHandler,
  ]);

  return (
    <>
      {children}
      {status && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: 16,
            left: 16,
            zIndex: 10000,
            width: "min(360px, calc(100vw - 32px))",
            padding: "14px 16px",
            borderRadius: 10,
            color: "#fff",
            background: status.state === "error" ? "#7f1d1d" : "#171717",
            boxShadow: "0 8px 30px #0004",
            direction: "rtl",
            fontFamily: "inherit",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {status.state === "preparing"
                ? `آماده‌سازی ${status.filename}`
                : status.state === "uploading"
                  ? `در حال آپلود ${status.filename}`
                  : status.state === "complete"
                    ? `آپلود ${status.filename} کامل شد`
                    : `آپلود ${status.filename} ناموفق بود`}
            </span>
            <strong>{status.state === "uploading" ? `${status.percentage}%` : status.state === "preparing" ? "…" : ""}</strong>
          </div>
          {(status.state === "uploading" || status.state === "preparing") && (
            <div
              style={{ height: 5, marginTop: 10, overflow: "hidden", borderRadius: 5, background: "#ffffff33" }}
            >
              <div
                style={{
                  width: status.state === "preparing" ? "35%" : `${status.percentage}%`,
                  height: "100%",
                  background: "#c8ff00",
                  transition: "width 150ms ease",
                }}
              />
            </div>
          )}
          {status.state === "complete" && (
            <div style={{ height: 5, marginTop: 10, borderRadius: 5, background: "#c8ff00" }} />
          )}
          {status.message && <p style={{ margin: "8px 0 0", fontSize: 12 }}>{status.message}</p>}
          {status.state === "error" && (
            <button
              type="button"
              onClick={() => setStatus(null)}
              style={{ marginTop: 8, color: "inherit", background: "transparent", border: 0, cursor: "pointer" }}
            >
              بستن
            </button>
          )}
        </div>
      )}
    </>
  );
}
