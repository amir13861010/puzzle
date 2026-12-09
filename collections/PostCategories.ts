import type { CollectionConfig } from "payload";
import { revalidatePublicContent, revalidatePublicDelete } from "./hooks/revalidateContent";

export const PostCategories: CollectionConfig = {
  slug: "post_categories",
  labels: { singular: "دسته مقاله", plural: "دسته‌های مقاله" },
  admin: {
    group: "محتوا",
    useAsTitle: "name",
    defaultColumns: ["name", "parent", "slug"],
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
      label: "نام دسته",
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      label: "Slug (انگلیسی)",
    },
    {
      name: "parent",
      type: "relationship",
      relationTo: "post_categories",
      label: "دسته مادر",
      admin: {
        description:
          "اگه این یه دسته فرزنده، دسته مادرش رو انتخاب کن. اگه دسته مادره، خالی بذار.",
      },
      filterOptions: ({ id }) => {
        // نمی‌تونه خودش والد خودش باشه
        if (id) return { id: { not_equals: id } };
        return true;
      },
    },
    {
      name: "description",
      type: "textarea",
      label: "توضیحات",
    },
  ],
};