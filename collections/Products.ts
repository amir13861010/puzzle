import type { CollectionConfig } from "payload";
import { revalidatePublicContent, revalidatePublicDelete } from "./hooks/revalidateContent";

export const Products: CollectionConfig = {
  slug: "products",
  labels: { singular: "محصول", plural: "محصولات" },
  admin: {
    useAsTitle: "name",
    group: "فروشگاه",
  },
  hooks: {
    afterChange: [revalidatePublicContent],
    afterDelete: [revalidatePublicDelete],
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "price",
      type: "number",
      required: true,
    },
    {
      name: "description",
      type: "textarea",
    },
    {
      name: "category",
      type: "text",
    },
    {
      name: "image_url",
      type: "text",
      admin: { hidden: true },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: "تصویر محصول",
      admin: { description: "تصویر را همین‌جا آپلود یا از مدیا انتخاب کن." },
    },
  ],
};
