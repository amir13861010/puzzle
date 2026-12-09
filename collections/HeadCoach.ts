import type { CollectionConfig } from "payload";
import { revalidatePublicContent, revalidatePublicDelete } from "./hooks/revalidateContent";

export const HeadCoach: CollectionConfig = {
  slug: "head_coach",
  labels: { singular: "مربی ارشد", plural: "مربی ارشد" },
  admin: {
    useAsTitle: "title",
    group: "آموزش",
  },
  hooks: {
    afterChange: [revalidatePublicContent],
    afterDelete: [revalidatePublicDelete],
  },
  fields: [
    {
      name: "image_url",
      type: "text",
      admin: { hidden: true },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: "تصویر مربی ارشد",
    },
    {
      name: "alt",
      type: "text",
    },
    {
      name: "title",
      type: "text",
    },
    {
      name: "name",
      type: "text",
    },
    {
      name: "role",
      type: "text",
    },
    {
      name: "description",
      type: "textarea",
    },
  ],
};
