import type { CollectionConfig } from "payload";
import { revalidatePublicContent, revalidatePublicDelete } from "./hooks/revalidateContent";

export const Partners: CollectionConfig = {
  slug: "partners",
  labels: { singular: "همکار", plural: "همکاران" },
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
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "logo_url",
      type: "text",
      admin: { hidden: true },
    },
    {
      name: "logo",
      type: "upload",
      relationTo: "media",
      label: "لوگوی همکار",
    },
    {
      name: "alt",
      type: "text",
    },
    {
      name: "website_url",
      type: "text",
    },
  ],
};
