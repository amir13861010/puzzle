import type { CollectionConfig } from "payload";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "دسته فروشگاه", plural: "دسته‌های فروشگاه" },
  admin: {
    useAsTitle: "name",
    group: "فروشگاه",
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
    },
    {
      name: "sort_order",
      type: "number",
      defaultValue: 0,
    },
  ],
};