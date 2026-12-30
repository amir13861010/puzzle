import { APIError, type CollectionConfig } from "payload";
import { commitClientUploadBytes } from "@/lib/uploads/commit-client-upload";
import { normalizeUploadedImage } from "@/lib/uploads/normalize-image";

const webp = (quality: number) => ({
  format: "webp" as const,
  options: {
    quality,
    effort: 1,
    smartSubsample: true,
  },
});

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "رسانه", plural: "رسانه" },
  admin: {
    group: "محتوا",
    description: "عکس در هر اندازه‌ای انتخاب می‌شود و قبل از ذخیره، ضلع بلندش حداکثر ۲۴۰۰ پیکسل می‌شود. از داخل هر رسانه می‌توان عکس را جایگزین کرد.",
    components: {
      edit: {
        beforeDocumentControls: ["./components/admin/ReplaceMediaButton#default"],
      },
    },
  },
  access: {
    read: () => true,
  },
  upload: {
    adminThumbnail: "thumbnail",
    focalPoint: false,
    crop: false,
    // ReplaceMediaButton writes unique timestamped filenames on replace, so edge CDN
    // caching avoids repeated Serverless + Blob roundtrips while keeping replacements fresh.
    modifyResponseHeaders: ({ headers }) => {
      headers.set("Cache-Control", "public, max-age=3600, s-maxage=2592000, stale-while-revalidate=86400");
      return headers;
    },
    imageSizes: [
      {
        name: "thumbnail",
        width: 480,
        withoutEnlargement: true,
        formatOptions: webp(62),
        admin: { disableListColumn: true, disableListFilter: true },
      },
      {
        name: "card",
        width: 1400,
        withoutEnlargement: true,
        formatOptions: webp(74),
        admin: { disableListColumn: true, disableListFilter: true },
      },
    ],
  },
  hooks: {
    beforeOperation: [
      async ({ operation, req }) => {
        if ((operation !== "create" && operation !== "update") || !req.file) return;
        try {
          await normalizeUploadedImage(req.file);
        } catch (error) {
          req.payload.logger.error({ err: error, msg: "نرمال‌سازی تصویر رسانه ناموفق بود" });
          const mime = (req.file.mimetype || "").toLowerCase();
          if (mime.includes("heic") || mime.includes("heif") || req.file.size > 8_000_000) {
            throw new APIError("این عکس برای ذخیره خیلی بزرگ است. همان فایل را دوباره انتخاب کنید تا قبل از آپلود کوچک شود.", 400);
          }
        }
      },
    ],
    beforeChange: [
      async ({ data, req }) => {
        await commitClientUploadBytes(req.file);
        return data;
      },
    ],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      label: "متن جایگزین",
      admin: { rtl: true },
    },
  ],
};