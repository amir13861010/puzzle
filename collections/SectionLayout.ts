import type { CollectionConfig } from "payload";
import { revalidatePublicContent, revalidatePublicDelete } from "./hooks/revalidateContent";

export const SectionLayout: CollectionConfig = {
  slug: "section_layout",
  labels: { singular: "چیدمان صفحه", plural: "چیدمان صفحه" },
  orderable: true,
  admin: {
    useAsTitle: "type",
    group: "صفحه اصلی",
  },
  hooks: {
    afterChange: [revalidatePublicContent],
    afterDelete: [revalidatePublicDelete],
  },
  fields: [
    {
      name: "type",
      type: "text",
      required: true,
    },
    {
      name: "source",
      type: "number",
    },
    {
      name: "is_visible",
      type: "checkbox",
      defaultValue: true,
    },
  ],
};