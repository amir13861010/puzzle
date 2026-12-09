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
];
