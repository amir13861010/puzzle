import type { CollectionConfig } from "payload";

export const Submenu: CollectionConfig = {
  slug: "submenu",
  labels: { singular: "زیرمنو", plural: "زیرمنوها" },
  orderable: true,
  admin: {
    useAsTitle: "label",
    group: "تنظیمات سایت",
  },
  fields: [
    {
      name: "menu_id",
      type: "text",
    },
    {
      name: "label",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
    },
  ],
};