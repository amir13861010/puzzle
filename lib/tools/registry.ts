export type ToolModule = {
  slug: string;
  title: string;
  description: string;
  href: string;
  enabled: boolean;
};

export const tools: ToolModule[] = [
  {
    slug: "speed-test",
    title: "تست سرعت",
    description: "با یک اجرا صفحه‌های اصلی را باز می‌کند و صفحه‌های کند، سکشن‌های سنگین، میانگین و نمره کلی را برمی‌گرداند.",
    href: "/admin/tools/speed-test",
    enabled: true,
  },
  {
    slug: "media",
    title: "مدیریت تصاویر و فایل‌ها",
    description: "حجم تصویرها را بدون افت کیفیت کم می‌کند، نتیجهٔ هر فایل را نگه می‌دارد و دفعهٔ بعد همان فایل‌ها را دوباره پردازش نمی‌کند.",
    href: "/admin/tools/media",
    enabled: true,
  },
];
