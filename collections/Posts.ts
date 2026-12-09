import type { CollectionConfig, FilterOptionsProps } from "payload";
import { postEditor } from "./postEditor";
import { revalidatePost, revalidatePostDelete } from "./hooks/revalidateContent";

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "مقاله", plural: "مقاله‌ها" },
  admin: {
    group: "محتوا",
    useAsTitle: "title",
    description: "کاور تکی یا گالری اسلایدری را از تب تصاویر انتخاب کن. داخل متن هم می‌توانی تصویر، اسلایدر و باکس تاکید بگذاری.",
    defaultColumns: ["title", "mediaLayout", "parentCategory", "status", "publishedAt"],
  },
  access: {
    read: ({ req }) => {
      if (req.user) return true;
      return {
        status: {
          equals: "published",
        },
      };
    },
  },
  hooks: {
    afterChange: [revalidatePost],
    afterDelete: [revalidatePostDelete],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "نوشته",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              label: "عنوان مقاله",
              admin: { rtl: true },
            },
            {
              name: "slug",
              type: "text",
              required: true,
              unique: true,
              label: "Slug (انگلیسی)",
              admin: {
                description: "آدرس یکتای مقاله",
              },
            },
            {
              name: "excerpt",
              type: "textarea",
              maxLength: 300,
              label: "خلاصه مقاله",
              admin: { rtl: true },
            },
            {
              name: "content",
              type: "richText",
              required: true,
              label: "محتوای مقاله",
              editor: postEditor,
            },
          ],
        },
        {
          label: "تصاویر",
          description: "تصمیم بگیر مقاله یک عکس اصلی داشته باشد یا چند عکس که به صورت اسلایدر نشان داده شوند.",
          fields: [
            {
              name: "mediaLayout",
              type: "select",
              label: "چیدمان تصویر اصلی",
              defaultValue: "single",
              required: true,
              options: [
                { label: "فقط یک تصویر", value: "single" },
                { label: "اسلایدر چند تصویر", value: "slider" },
              ],
            },
            {
              name: "coverImage",
              type: "upload",
              relationTo: "media",
              label: "تصویر اصلی",
              admin: {
                description: "در حالت تک‌تصویر همین عکس نمایش داده می‌شود. در حالت اسلایدر، عکس اول گالری است.",
              },
            },
            {
              name: "gallery",
              type: "array",
              label: "تصاویر اسلایدر",
              labels: { singular: "تصویر", plural: "تصاویر" },
              admin: {
                description: "این تصویرها بعد از تصویر اصلی در اسلایدر می‌آیند.",
                condition: (data) => data?.mediaLayout === "slider",
              },
              fields: [
                {
                  name: "image",
                  type: "upload",
                  relationTo: "media",
                  required: true,
                  label: "تصویر",
                },
                {
                  name: "caption",
                  type: "text",
                  label: "توضیح",
                  admin: { rtl: true },
                },
              ],
            },
          ],
        },
        {
          label: "دسته‌بندی",
          fields: [
            {
              name: "parentCategory",
              type: "relationship",
              relationTo: "post_categories",
              required: true,
              label: "دسته مادر",
              filterOptions: {
                parent: { exists: false },
              } as never,
              admin: {
                description: "اول دسته مادر رو انتخاب کن",
              },
            },
            {
              name: "subCategory",
              type: "relationship",
              relationTo: "post_categories",
              required: true,
              label: "زیردسته",
              filterOptions: (({ data }: FilterOptionsProps) => {
                const parentId = data?.parentCategory;
                if (!parentId) return false;
                return {
                  parent: { equals: parentId },
                };
              }) as never,
              admin: {
                description: "بعد از انتخاب دسته مادر، زیردسته رو انتخاب کن",
              },
            },
          ],
        },
      ],
    },
    {
      name: "status",
      type: "select",
      defaultValue: "draft",
      required: true,
      label: "وضعیت",
      options: [
        { label: "پیش‌نویس", value: "draft" },
        { label: "منتشر شده", value: "published" },
      ],
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "publishedAt",
      type: "date",
      label: "تاریخ انتشار",
      admin: {
        position: "sidebar",
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
  ],
};
