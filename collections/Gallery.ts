import type { CollectionConfig } from "payload";
import { revalidatePublicContent, revalidatePublicDelete } from "./hooks/revalidateContent";

export const Gallery: CollectionConfig = {
  slug: "gallery",
  labels: { singular: "گالری", plural: "گالری" },
  orderable: true,
  admin: {
    useAsTitle: "title",
    group: "صفحه اصلی",
  },
  hooks: {
    afterChange: [revalidatePublicContent],
    afterDelete: [revalidatePublicDelete],
  },
  fields: [
    {
      name: "category",
      type: "select",
      required: true,
      options: [
        { label: "Events", value: "events" },
        { label: "Books", value: "books" },
      ],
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
      label: "تصویر گالری",
    },
    {
      name: "alt",
      type: "text",
    },
    {
      name: "title",
      type: "text",
    },
  ],
};
