import type { CollectionConfig } from "payload";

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
    description: "تصاویر قبل از آپلود در مرورگر فشرده می‌شوند و فقط دو نسخهٔ سبک وب‌پی ساخته می‌شود. از داخل هر رسانه می‌توان عکس را با فایل جدید جایگزین کرد.",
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
    // Replacing a file keeps the same address. A year-long cache would keep
    // showing the previous bytes, including a broken empty upload.
    modifyResponseHeaders: ({ headers }) => {
      headers.set("Cache-Control", "public, max-age=0, must-revalidate");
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
  fields: [
    {
      name: "alt",
      type: "text",
      label: "متن جایگزین",
      admin: { rtl: true },
    },
  ],
};
