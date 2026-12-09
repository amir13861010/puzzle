import type { CollectionConfig } from "payload";
import { revalidatePublicContent, revalidatePublicDelete } from "./hooks/revalidateContent";

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  labels: { singular: "بازخورد", plural: "بازخوردها" },
  orderable: true,
  admin: {
    useAsTitle: "name",
    group: "صفحه اصلی",
  },
  hooks: {
    afterChange: [revalidatePublicContent],
    afterDelete: [revalidatePublicDelete],
  },
  fields: [
    {
      name: "type",
      type: "select",
      required: true,
      options: [
        { label: "Text", value: "text" },
        { label: "Video", value: "video" },
      ],
    },
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "role",
      type: "text",
    },
    {
      name: "quote",
      type: "textarea",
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
      label: "تصویر",
    },
    {
      name: "video_url",
      type: "text",
    },
    {
      name: "alt",
      type: "text",
    },
  ],
};
