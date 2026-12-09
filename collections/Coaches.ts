import type { CollectionConfig } from "payload";
import { revalidatePublicContent, revalidatePublicDelete } from "./hooks/revalidateContent";

export const Coaches: CollectionConfig = {
  slug: "coaches",
  labels: { singular: "مربی", plural: "مربی‌ها" },
  orderable: true,
  admin: {
    useAsTitle: "name",
    group: "آموزش",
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
      name: "role",
      type: "text",
    },
    {
      name: "description",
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
      label: "تصویر مربی",
    },
    {
      name: "alt",
      type: "text",
    },
  ],
};
