import type { CollectionConfig } from "payload";

export const Menu: CollectionConfig = {
  slug: "menu",
  labels: { singular: "منو", plural: "منوها" },
  orderable: true,
  admin: {
    useAsTitle: "title",
    group: "تنظیمات سایت",
  },
  fields: [
    {
      name: "title",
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