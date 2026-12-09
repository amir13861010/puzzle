import type { CollectionConfig } from "payload";
import { revalidatePublicContent } from "./hooks/revalidateContent";

export const Settings: CollectionConfig = {
  slug: "settings",
  labels: { singular: "تنظیمات", plural: "تنظیمات" },
  admin: {
    useAsTitle: "telegram",
    group: "تنظیمات سایت",
  },
  hooks: {
    afterChange: [revalidatePublicContent],
  },
  fields: [
    {
      name: "telegram",
      type: "text",
      defaultValue: "https://t.me/",
    },
    {
      name: "whatsapp",
      type: "text",
      defaultValue: "https://wa.me/",
    },
    {
      name: "hero_title",
      type: "textarea",
    },
    {
      name: "hero_subtitle",
      type: "textarea",
    },
  ],
};