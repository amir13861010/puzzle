import type { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "کاربر", plural: "کاربرها" },
  auth: true,
  admin: {
    useAsTitle: "email",
    group: "تنظیمات سایت",
  },
  fields: [],
};