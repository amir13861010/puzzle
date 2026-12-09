import {
  BlocksFeature,
  EXPERIMENTAL_TableFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { Block } from "payload";

const imageSliderBlock: Block = {
  slug: "imageSlider",
  labels: { singular: "اسلایدر تصویر", plural: "اسلایدرهای تصویر" },
  fields: [
    {
      name: "images",
      type: "array",
      label: "تصاویر اسلایدر",
      minRows: 2,
      labels: { singular: "تصویر", plural: "تصاویر" },
      admin: {
        description: "حداقل دو تصویر. در صفحهٔ مقاله پشت سر هم نمایش داده می‌شوند.",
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
          label: "توضیح کوتاه",
          admin: { rtl: true },
        },
      ],
    },
  ],
};

const figureBlock: Block = {
  slug: "figure",
  labels: { singular: "تصویر داخل متن", plural: "تصاویر داخل متن" },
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
    {
      name: "width",
      type: "select",
      label: "عرض",
      defaultValue: "wide",
      options: [
        { label: "تمام عرض متن", value: "wide" },
        { label: "متوسط", value: "medium" },
      ],
    },
  ],
};

const calloutBlock: Block = {
  slug: "callout",
  labels: { singular: "باکس تاکید", plural: "باکس‌های تاکید" },
  fields: [
    {
      name: "tone",
      type: "select",
      label: "نوع",
      defaultValue: "note",
      options: [
        { label: "یادداشت", value: "note" },
        { label: "هایلایت", value: "highlight" },
        { label: "هشدار", value: "warning" },
      ],
    },
    {
      name: "text",
      type: "textarea",
      label: "متن",
      required: true,
      admin: { rtl: true },
    },
  ],
};

export const postEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures,
    EXPERIMENTAL_TableFeature(),
    BlocksFeature({
      blocks: [figureBlock, imageSliderBlock, calloutBlock],
    }),
  ],
});
